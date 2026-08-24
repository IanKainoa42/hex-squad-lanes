require "json"
require "open3"

module ReleaseSupport
  class Error < StandardError; end

  DEFAULT_XCODE = "/Applications/Xcode-26.6.0.app/Contents/Developer"
  REQUIRED_CREDENTIAL_KEYS = %w[ASC_KEY_ID ASC_ISSUER_ID ASC_KEY_PATH].freeze

  module_function

  def required_app_version(env = ENV)
    version = env["SHIP_APP_VERSION"].to_s.strip
    raise Error, "SHIP_APP_VERSION is required and must name the exact App Store version" if version.empty?
    unless version.match?(/\A\d+(?:\.\d+){1,2}\z/)
      raise Error, "SHIP_APP_VERSION must be an exact numeric version such as 1.0 or 1.0.0"
    end

    version
  end

  def canonical_build(repo_root)
    path = File.join(repo_root, "app", "www", "build-info.js")
    raise Error, "canonical build-info.js is missing: #{path}" unless File.file?(path)

    matches = File.read(path, encoding: "UTF-8").scan(/globalThis\.HSL_BUILD_NUMBER\s*=\s*([1-9]\d*)\s*;/)
    unless matches.length == 1
      raise Error, "#{path} must assign HSL_BUILD_NUMBER exactly once as a positive integer"
    end

    matches.fetch(0).fetch(0)
  end

  def credentials(env: ENV, fastlane_dir:, warn:)
    values = REQUIRED_CREDENTIAL_KEYS.to_h { |key| [key, env[key].to_s.strip] }
    if values.values.all? { |value| !value.empty? }
      key_path = File.expand_path(values.fetch("ASC_KEY_PATH"))
      raise Error, "ASC_KEY_PATH does not exist: #{key_path}" unless File.file?(key_path)

      return {
        "key_id" => values.fetch("ASC_KEY_ID"),
        "issuer_id" => values.fetch("ASC_ISSUER_ID"),
        "key" => File.read(key_path, encoding: "UTF-8"),
      }
    end

    legacy_path = File.join(fastlane_dir, "AuthKey.json")
    unless File.file?(legacy_path)
      missing = values.select { |_, value| value.empty? }.keys.join(", ")
      raise Error, "missing ASC credentials (#{missing}); set ASC_KEY_ID, ASC_ISSUER_ID, and ASC_KEY_PATH"
    end

    warn.call("!!! WARNING: using legacy ignored AuthKey.json; migrate to ASC_KEY_ID, ASC_ISSUER_ID, and ASC_KEY_PATH !!!")
    parsed = JSON.parse(File.read(legacy_path, encoding: "UTF-8"))
    required = %w[key_id issuer_id key]
    missing = required.select { |key| parsed[key].to_s.empty? }
    raise Error, "legacy AuthKey.json is missing #{missing.join(', ')}" unless missing.empty?

    parsed.slice(*required)
  rescue JSON::ParserError => error
    raise Error, "legacy AuthKey.json is invalid JSON: #{error.message}"
  end

  def prepare_build_environment!(env = ENV)
    developer_dir = env["DEVELOPER_DIR"].to_s.strip
    developer_dir = DEFAULT_XCODE if developer_dir.empty?
    developer_dir = File.expand_path(developer_dir)
    raise Error, "stable Xcode developer directory is missing: #{developer_dir}" unless File.directory?(developer_dir)

    env["DEVELOPER_DIR"] = developer_dir
    path_entries = env["PATH"].to_s.split(":").reject { |entry| entry.empty? || entry == "/usr/bin" }
    env["PATH"] = (["/usr/bin"] + path_entries).join(":")
    developer_dir
  end

  def find_repo_root(start_dir)
    current = File.expand_path(start_dir)
    loop do
      return current if File.file?(File.join(current, "store", "build-metadata.py"))

      parent = File.dirname(current)
      break if parent == current
      current = parent
    end
    raise Error, "cannot locate repository root from #{start_dir}"
  end

  def plist_value(path, key)
    raise Error, "plist is missing: #{path}" unless File.file?(path)

    stdout, stderr, status = Open3.capture3(
      "/usr/bin/plutil",
      "-extract",
      key,
      "raw",
      "-o",
      "-",
      path
    )
    unless status.success?
      details = [stdout, stderr].reject(&:empty?).join("\n").strip
      raise Error, "cannot read #{key} from #{path}: #{details}"
    end

    stdout.strip
  end

  def verify_generated_build_identity!(app_dir:, canonical_build:)
    project_path = File.join(app_dir, "ios", "App", "App.xcodeproj", "project.pbxproj")
    plist_path = File.join(app_dir, "ios", "App", "App", "Info.plist")
    raise Error, "generated Xcode project is missing: #{project_path}" unless File.file?(project_path)

    project_versions = File.read(project_path, encoding: "UTF-8")
                           .scan(/CURRENT_PROJECT_VERSION\s*=\s*([1-9]\d*)\s*;/)
                           .flatten
    unless project_versions.length == 2
      raise Error,
            "generated project must contain exactly two CURRENT_PROJECT_VERSION values; " \
            "found #{project_versions.length}"
    end
    unless project_versions.all? { |version| version == canonical_build.to_s }
      raise Error,
            "generated CURRENT_PROJECT_VERSION values #{project_versions.join(', ')} do not all equal " \
            "canonical build #{canonical_build}"
    end

    plist_version = plist_value(plist_path, "CFBundleVersion")
    unless plist_version == canonical_build.to_s
      raise Error,
            "generated Info.plist CFBundleVersion #{plist_version} does not equal canonical build #{canonical_build}"
    end

    { project_versions: project_versions, plist_version: plist_version }
  end

  def verify_archive_build_identity!(archive_path:, canonical_build:, product_name: "Hex Squad Tactics")
    plist_path = File.join(
      archive_path.to_s,
      "Products",
      "Applications",
      "#{product_name}.app",
      "Info.plist"
    )
    plist_version = plist_value(plist_path, "CFBundleVersion")
    unless plist_version == canonical_build.to_s
      raise Error,
            "archive CFBundleVersion #{plist_version} does not equal canonical build #{canonical_build}"
    end

    { plist_path: plist_path, plist_version: plist_version }
  end

  def verify_release_payload!(app_dir:, public_dir: nil, archive_path: nil, node: ENV.fetch("HSL_NODE_BIN", "node"))
    checker = File.join(app_dir, "scripts", "check-release.mjs")
    raise Error, "release checker is missing: #{checker}" unless File.file?(checker)

    arguments = [checker]
    arguments.concat(["--public-dir", public_dir.to_s]) if public_dir
    arguments.concat(["--archive-path", archive_path.to_s]) if archive_path
    stdout, stderr, status = Open3.capture3(node, *arguments)
    unless status.success?
      details = [stdout, stderr].reject(&:empty?).join("\n").strip
      raise Error, "release checker failed: #{details}"
    end

    stdout
  rescue SystemCallError => error
    raise Error, "release checker could not run: #{error.message}"
  end

  def raise_app_creation_failure!(error)
    raise Error,
          "APP_CREATE_FAILED (#{error.class}): #{error.message.to_s[0, 300]}",
          error.backtrace
  end

  def stage_metadata(repo_root:, output_dir:, python: "/usr/bin/python3")
    script = File.join(repo_root, "store", "build-metadata.py")
    raise Error, "metadata generator is missing: #{script}" unless File.file?(script)
    raise Error, "Python interpreter is missing: #{python}" unless File.executable?(python)

    stdout, stderr, status = Open3.capture3(python, script, "--output", output_dir)
    unless status.success?
      details = [stdout, stderr].reject(&:empty?).join("\n").strip
      raise Error, "metadata generator failed: #{details}"
    end

    metadata_path = File.join(output_dir, "metadata")
    screenshots_path = File.join(output_dir, "screenshots")
    unless File.directory?(metadata_path) && File.directory?(screenshots_path)
      raise Error, "metadata generator did not create metadata and screenshots under #{output_dir}"
    end

    { metadata_path: metadata_path, screenshots_path: screenshots_path }
  end

  def select_exact_version(versions, requested_version)
    matches = versions.select { |version| version.version_string.to_s == requested_version.to_s }
    unless matches.length == 1
      raise Error, "expected exactly one App Store version #{requested_version.inspect}; found #{matches.length}"
    end

    matches.fetch(0)
  end

  def select_exact_valid_build(builds, requested_build, requested_app_version)
    matches = builds.select do |build|
      pre_release = build.respond_to?(:pre_release_version) && build.pre_release_version
      build.version.to_s == requested_build.to_s &&
        build.processing_state.to_s == "VALID" &&
        pre_release && pre_release.version.to_s == requested_app_version.to_s
    end
    unless matches.length == 1
      raise Error,
            "expected exactly one VALID build #{requested_build} for App Store version #{requested_app_version}; " \
            "found #{matches.length}"
    end

    matches.fetch(0)
  end
end
