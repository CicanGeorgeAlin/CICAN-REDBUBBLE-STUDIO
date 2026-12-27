# CICAN REDBUBBLE STUDIO

**Your art. Every product. Ready to upload.**

A free browser-based toolkit with two focused tools:

1. **Image Studio** — upload one PNG, JPG or WebP artwork, create product-sized PNG files from 55 included product presets, and download the selected files together as one ZIP.
2. **SEO Studio** — use the same uploaded artwork for AI vision analysis and generate one listing title, one main tag, exactly 14 additional tags, and one product description. Copy each field separately or copy everything together.

## Website

https://cicangeorgealin.github.io/CICAN-REDBUBBLE-STUDIO/

## Important setup

Image processing happens locally in the visitor's browser. The AI SEO feature requires the separate Cloudflare Worker in `worker/` to be deployed and configured with an OpenAI API key stored as a Worker secret. The website's SEO endpoint setting must point to that deployed Worker. Never publish an API key in this repository or enter it into the public website.

## Accuracy and limitations

- The artwork is uploaded once in Image Studio; the same selected file is sent to the configured AI Worker for SEO analysis.
- SEO output is based on visual analysis plus optional user notes. It is not live Redbubble search-volume research and cannot guarantee search rankings or sales.
- The 55 product presets are a convenience set based on dimensions collected for this project. Check current Redbubble upload requirements before publishing.
- Large canvases and a 55-file ZIP can use substantial browser memory, especially on phones. A successful GitHub Pages deployment does not prove a full 55-file export works on every device. Test the download on the target device.
- ZIP generation requires an internet connection to load JSZip from cdnjs.

## Google Search

The repository includes a sitemap and robots.txt for search engine discovery. Add the exact website URL above as a URL-prefix property in Google Search Console, verify ownership using one of Google's offered methods, then submit `https://cicangeorgealin.github.io/CICAN-REDBUBBLE-STUDIO/sitemap.xml`. Indexing and ranking are controlled by Google and are not guaranteed.

## Support

[Buy Me a Coffee](https://buymeacoffee.com/cican)

© CICAN GEORGE ALIN
