# frozen_string_literal: true

require 'digest'
require 'set'

# Run after Sass, Liquid, translations and HTML compression. The original tags
# remain usable when there is no compiled output (e.g. an incremental build).
module PageAssets
  GENERATED = %w[/assets/css/main.css /assets/css/after-hours.css /assets/js/after-hours-bundle.js].freeze
  SCRIPTS = %w[i18n.js site-reveal.js sports-awards-gallery.js].freeze
  ICON_RULE = /(?<=\})\.((?:fa|ai)-[a-z0-9-]+):{1,2}before\{content:"[^"{}]*"\}/

  def self.home_css(css, html, assets_url)
    # Only standalone glyph mappings are optional. Preserve font faces,
    # shared selectors, modifiers and the original cascade in both languages.
    icons = html.scan(/\b(?:fa|ai)-[a-z0-9-]+/).to_set
    trimmed = css.gsub(ICON_RULE) { |rule| icons.include?(Regexp.last_match(1)) ? rule : '' }
    # In a style element, relative URLs resolve against / or /zh/, not /assets/css/.
    trimmed.gsub(%r{url\((["']?)\.\./}) { "url(#{Regexp.last_match(1)}#{assets_url}/" }
  end

  def self.inline_home(html, files)
    css = files['/assets/css/main.css']
    if css
      html.sub!(%r{<link rel="stylesheet" href="([^"]*/assets)/css/main\.css\?v=\d+">}) do
        "<style>#{home_css(css, html, Regexp.last_match(1))}</style>"
      end
    end
    html.gsub!(%r{<script src="[^"]*(/assets/js/(?:i18n|site-reveal)\.js)(?:\?v=\d+)?"(?: defer)?></script>}) do
      "<script>#{files.fetch(Regexp.last_match(1))}</script>"
    end
  end

  def self.apply(site)
    files = {}
    site.pages.each do |page|
      files[page.url] = page.output if GENERATED.include?(page.url) && !page.output.to_s.empty?
    end
    SCRIPTS.each do |name|
      files["/assets/js/#{name}"] = File.read(site.in_source_dir('assets', 'js', name), encoding: 'UTF-8')
    end
    # A metrics-only rebuild should not invalidate all the cached assets.
    versions = files.transform_values { |data| Digest::SHA256.hexdigest(data)[0, 12] }
    (site.pages + site.documents).each do |page|
      next unless page.output_ext == '.html' && page.output

      inline_home(page.output, files) if page.data['layout'] == 'home'
      page.output.gsub!(%r{(/assets/(?:css|js)/[\w.-]+)\?v=\d+}) do |url|
        path = Regexp.last_match(1)
        versions.key?(path) ? "#{path}?v=#{versions[path]}" : url
      end
    end
  end
end

Jekyll::Hooks.register(:site, :post_render) { |site| PageAssets.apply(site) }
