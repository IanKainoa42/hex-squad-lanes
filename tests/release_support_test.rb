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

  def test_reads_canonical_numeric_build_info_and_rejects_a_missing_source
    Dir.mktmpdir do |repo|
      build_info = File.join(repo, "app", "www", "build-info.js")
      FileUtils.mkdir_p(File.dirname(build_info))
      File.write(build_info, "globalThis.HSL_BUILD_NUMBER = 417;\n")

      assert_equal "417", ReleaseSupport.canonical_build(repo)
      FileUtils.rm_f(build_info)
      error = assert_raises(ReleaseSupport::Error) do
        ReleaseSupport.canonical_build(repo)
      end
      assert_match(/build-info\.js.*missing/, error.message)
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

  def test_generated_identity_accepts_two_matching_project_values_and_plist
    assert_respond_to ReleaseSupport, :verify_generated_build_identity!
    Dir.mktmpdir do |app_dir|
      write_generated_identity(app_dir, pbx_versions: %w[302 302], plist_version: "302")

      verified = ReleaseSupport.verify_generated_build_identity!(
        app_dir: app_dir,
        canonical_build: "302"
      )

      assert_equal({ project_versions: %w[302 302], plist_version: "302" }, verified)
    end
  end

  def test_generated_identity_rejects_project_value_different_from_canonical
    assert_respond_to ReleaseSupport, :verify_generated_build_identity!
    Dir.mktmpdir do |app_dir|
      write_generated_identity(app_dir, pbx_versions: %w[302 301], plist_version: "302")

      error = assert_raises(ReleaseSupport::Error) do
        ReleaseSupport.verify_generated_build_identity!(app_dir: app_dir, canonical_build: "302")
      end

      assert_match(/CURRENT_PROJECT_VERSION.*302, 301/, error.message)
    end
  end

  def test_generated_identity_requires_both_project_values
    assert_respond_to ReleaseSupport, :verify_generated_build_identity!
    Dir.mktmpdir do |app_dir|
      write_generated_identity(app_dir, pbx_versions: ["302"], plist_version: "302")

      error = assert_raises(ReleaseSupport::Error) do
        ReleaseSupport.verify_generated_build_identity!(app_dir: app_dir, canonical_build: "302")
      end

      assert_match(/exactly two CURRENT_PROJECT_VERSION/, error.message)
    end
  end

  def test_generated_identity_rejects_plist_value_different_from_canonical
    assert_respond_to ReleaseSupport, :verify_generated_build_identity!
    Dir.mktmpdir do |app_dir|
      write_generated_identity(app_dir, pbx_versions: %w[302 302], plist_version: "301")

      error = assert_raises(ReleaseSupport::Error) do
        ReleaseSupport.verify_generated_build_identity!(app_dir: app_dir, canonical_build: "302")
      end

      assert_match(/CFBundleVersion 301.*canonical build 302/, error.message)
    end
  end

  def test_archive_identity_reads_the_fastlane_archive_product_path
    assert_respond_to ReleaseSupport, :verify_archive_build_identity!
    Dir.mktmpdir do |archive_path|
      write_archive_identity(archive_path, plist_version: "302")

      verified = ReleaseSupport.verify_archive_build_identity!(
        archive_path: archive_path,
        canonical_build: "302"
      )

      expected = File.join(
        archive_path,
        "Products",
        "Applications",
        "Hex Squad Tactics.app",
        "Info.plist"
      )
      assert_equal({ plist_path: expected, plist_version: "302" }, verified)
    end
  end

  def test_archive_identity_rejects_build_different_from_canonical
    assert_respond_to ReleaseSupport, :verify_archive_build_identity!
    Dir.mktmpdir do |archive_path|
      write_archive_identity(archive_path, plist_version: "301")

      error = assert_raises(ReleaseSupport::Error) do
        ReleaseSupport.verify_archive_build_identity!(
          archive_path: archive_path,
          canonical_build: "302"
        )
      end

      assert_match(/archive CFBundleVersion 301.*canonical build 302/, error.message)
    end
  end

  def test_release_payload_checker_receives_explicit_generated_and_archive_paths
    Dir.mktmpdir do |repo|
      app_dir = File.join(repo, "app")
      checker = File.join(app_dir, "scripts", "check-release.mjs")
      capture = File.join(repo, "checker-arguments.txt")
      fake_node = File.join(repo, "fake-node")
      FileUtils.mkdir_p(File.dirname(checker))
      File.write(checker, "// fixture checker\n")
      File.write(fake_node, <<~SH)
        #!/bin/sh
        printf '%s\n' "$@" > #{capture}
      SH
      FileUtils.chmod(0o755, fake_node)

      ReleaseSupport.verify_release_payload!(
        app_dir: app_dir,
        public_dir: File.join(repo, "generated public"),
        archive_path: File.join(repo, "archive.xcarchive"),
        node: fake_node
      )

      assert_equal [
        checker,
        "--public-dir",
        File.join(repo, "generated public"),
        "--archive-path",
        File.join(repo, "archive.xcarchive"),
      ], File.readlines(capture, chomp: true)
    end
  end

  def test_release_payload_checker_failure_is_fatal
    Dir.mktmpdir do |repo|
      app_dir = File.join(repo, "app")
      checker = File.join(app_dir, "scripts", "check-release.mjs")
      fake_node = File.join(repo, "fake-node")
      FileUtils.mkdir_p(File.dirname(checker))
      File.write(checker, "// fixture checker\n")
      File.write(fake_node, <<~SH)
        #!/bin/sh
        echo 'nested payload mismatch' >&2
        exit 9
      SH
      FileUtils.chmod(0o755, fake_node)

      error = assert_raises(ReleaseSupport::Error) do
        ReleaseSupport.verify_release_payload!(
          app_dir: app_dir,
          public_dir: File.join(repo, "generated-public"),
          node: fake_node
        )
      end

      assert_match(/release checker failed.*nested payload mismatch/m, error.message)
    end
  end

  def test_app_creation_failure_is_re_raised_with_context
    source = RuntimeError.new("provider rejected request")

    error = assert_raises(ReleaseSupport::Error) do
      ReleaseSupport.raise_app_creation_failure!(source)
    end

    assert_match(/APP_CREATE_FAILED.*RuntimeError.*provider rejected request/, error.message)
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

  def write_generated_identity(app_dir, pbx_versions:, plist_version:)
    project_path = File.join(app_dir, "ios", "App", "App.xcodeproj", "project.pbxproj")
    plist_path = File.join(app_dir, "ios", "App", "App", "Info.plist")
    FileUtils.mkdir_p(File.dirname(project_path))
    FileUtils.mkdir_p(File.dirname(plist_path))
    File.write(
      project_path,
      pbx_versions.map { |version| "CURRENT_PROJECT_VERSION = #{version};" }.join("\n") + "\n"
    )
    write_plist(plist_path, plist_version)
  end

  def write_archive_identity(archive_path, plist_version:)
    plist_path = File.join(
      archive_path,
      "Products",
      "Applications",
      "Hex Squad Tactics.app",
      "Info.plist"
    )
    FileUtils.mkdir_p(File.dirname(plist_path))
    write_plist(plist_path, plist_version)
  end

  def write_plist(path, version)
    File.write(path, <<~PLIST)
      <?xml version="1.0" encoding="UTF-8"?>
      <!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
      <plist version="1.0">
      <dict>
        <key>CFBundleVersion</key>
        <string>#{version}</string>
      </dict>
      </plist>
    PLIST
  end

  def build(number, state, app_version)
    OpenStruct.new(
      version: number,
      processing_state: state,
      pre_release_version: OpenStruct.new(version: app_version)
    )
  end
end
