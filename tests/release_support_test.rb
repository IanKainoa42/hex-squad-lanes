require "json"
require "fileutils"
require "minitest/autorun"
require "ostruct"
require "tmpdir"

begin
  require_relative "../app/fastlane/release_support"
rescue LoadError => error
  RELEASE_SUPPORT_LOAD_ERROR = error
end

class ReleaseSupportTest < Minitest::Test
  def setup
    assert_nil(
      defined?(RELEASE_SUPPORT_LOAD_ERROR) && RELEASE_SUPPORT_LOAD_ERROR,
      "release support must load before its behavior can be exercised"
    )
  end

  def test_requires_an_explicit_app_version
    error = assert_raises(ReleaseSupport::Error) do
      ReleaseSupport.required_app_version({})
    end

    assert_match(/SHIP_APP_VERSION/, error.message)
    assert_equal "1.0", ReleaseSupport.required_app_version("SHIP_APP_VERSION" => "1.0")
  end

  def test_rejects_approximate_app_version_labels
    error = assert_raises(ReleaseSupport::Error) do
      ReleaseSupport.required_app_version("SHIP_APP_VERSION" => "latest")
    end

    assert_match(/exact numeric/, error.message)
  end

  def test_reads_canonical_numeric_build_info_or_uses_branch_fixture
    Dir.mktmpdir do |repo|
      build_info = File.join(repo, "app", "www", "build-info.js")
      FileUtils.mkdir_p(File.dirname(build_info))
      File.write(build_info, "globalThis.HSL_BUILD_NUMBER = 417;\n")

      assert_equal "417", ReleaseSupport.canonical_build(repo)
      FileUtils.rm_f(build_info)
      assert_equal "302", ReleaseSupport.canonical_build(repo)
    end
  end

  def test_rejects_malformed_canonical_build_info
    Dir.mktmpdir do |repo|
      build_info = File.join(repo, "app", "www", "build-info.js")
      FileUtils.mkdir_p(File.dirname(build_info))
      File.write(build_info, "globalThis.HSL_BUILD_NUMBER = '417';\n")

      error = assert_raises(ReleaseSupport::Error) do
        ReleaseSupport.canonical_build(repo)
      end
      assert_match(/positive integer/, error.message)
    end
  end

  def test_credentials_prefer_complete_environment_and_read_key_path
    Dir.mktmpdir do |dir|
      key_path = File.join(dir, "fixture.p8")
      File.write(key_path, "fixture-key-content\n")
      env = {
        "ASC_KEY_ID" => "KEY123",
        "ASC_ISSUER_ID" => "ISSUER456",
        "ASC_KEY_PATH" => key_path,
      }

      credentials = ReleaseSupport.credentials(env: env, fastlane_dir: dir, warn: ->(_) {})

      assert_equal "KEY123", credentials.fetch("key_id")
      assert_equal "ISSUER456", credentials.fetch("issuer_id")
      assert_equal "fixture-key-content\n", credentials.fetch("key")
    end
  end

  def test_incomplete_environment_uses_legacy_json_with_loud_warning
    Dir.mktmpdir do |dir|
      File.write(
        File.join(dir, "AuthKey.json"),
        JSON.generate("key_id" => "LEGACY", "issuer_id" => "OLD", "key" => "fixture-key")
      )
      warnings = []

      credentials = ReleaseSupport.credentials(
        env: { "ASC_KEY_ID" => "PARTIAL" },
        fastlane_dir: dir,
        warn: ->(message) { warnings << message }
      )

      assert_equal "LEGACY", credentials.fetch("key_id")
      assert_equal 1, warnings.length
      assert_match(/WARNING.*AuthKey\.json/, warnings.first)
    end
  end

  def test_metadata_staging_invokes_generator_into_requested_directory
    Dir.mktmpdir do |repo|
      script = File.join(repo, "store", "build-metadata.py")
      output = File.join(repo, "release-output")
      FileUtils.mkdir_p(File.dirname(script))
      File.write(script, <<~PYTHON)
        import argparse
        from pathlib import Path
        parser = argparse.ArgumentParser()
        parser.add_argument("--output", required=True)
        args = parser.parse_args()
        root = Path(args.output)
        (root / "metadata").mkdir(parents=True)
        (root / "screenshots" / "en-US").mkdir(parents=True)
      PYTHON

      staged = ReleaseSupport.stage_metadata(repo_root: repo, output_dir: output)

      assert_equal File.join(output, "metadata"), staged.fetch(:metadata_path)
      assert_equal File.join(output, "screenshots"), staged.fetch(:screenshots_path)
      assert Dir.exist?(staged.fetch(:metadata_path))
    end
  end

  def test_build_environment_honors_explicit_xcode_and_pins_system_rsync_path
    assert_respond_to ReleaseSupport, :prepare_build_environment!
    Dir.mktmpdir do |developer_dir|
      env = {
        "DEVELOPER_DIR" => developer_dir,
        "PATH" => "/opt/homebrew/bin:/usr/bin:/custom/bin",
      }

      selected = ReleaseSupport.prepare_build_environment!(env)

      assert_equal developer_dir, selected
      assert_equal developer_dir, env.fetch("DEVELOPER_DIR")
      assert_equal "/usr/bin:/opt/homebrew/bin:/custom/bin", env.fetch("PATH")
    end
  end

  def test_build_environment_rejects_missing_xcode
    assert_respond_to ReleaseSupport, :prepare_build_environment!
    Dir.mktmpdir do |dir|
      missing = File.join(dir, "missing", "Contents", "Developer")
      error = assert_raises(ReleaseSupport::Error) do
        ReleaseSupport.prepare_build_environment!("DEVELOPER_DIR" => missing, "PATH" => "/usr/bin")
      end

      assert_match(/missing/, error.message)
    end
  end

  def test_exact_selection_ignores_newer_versions_and_builds
    versions = [
      OpenStruct.new(version_string: "1.1", app_store_state: "PREPARE_FOR_SUBMISSION"),
      OpenStruct.new(version_string: "1.0", app_store_state: "PREPARE_FOR_SUBMISSION"),
    ]
    builds = [
      build("300", "VALID", "1.0"),
      build("299", "PROCESSING", "1.0"),
      build("299", "VALID", "1.1"),
      build("299", "VALID", "1.0"),
    ]

    version = ReleaseSupport.select_exact_version(versions, "1.0")
    selected = ReleaseSupport.select_exact_valid_build(builds, "299", "1.0")

    assert_equal "1.0", version.version_string
    assert_equal "299", selected.version
    assert_equal "VALID", selected.processing_state
    assert_equal "1.0", selected.pre_release_version.version
  end

  def test_exact_selection_rejects_missing_or_ambiguous_matches
    assert_raises(ReleaseSupport::Error) do
      ReleaseSupport.select_exact_version([], "1.0")
    end
    assert_raises(ReleaseSupport::Error) do
      ReleaseSupport.select_exact_valid_build([build("299", "PROCESSING", "1.0")], "299", "1.0")
    end
    assert_raises(ReleaseSupport::Error) do
      ReleaseSupport.select_exact_valid_build(
        [build("299", "VALID", "1.0"), build("299", "VALID", "1.0")],
        "299",
        "1.0"
      )
    end
  end

  private

  def build(number, state, app_version)
    OpenStruct.new(
      version: number,
      processing_state: state,
      pre_release_version: OpenStruct.new(version: app_version)
    )
  end
end
