# AtlasWeb Website Project Advisor for Gemini CLI

A lightweight, independent AtlasWeb extension for website project planning, service discovery and SEO package comparison. It connects to the public AtlasWeb MCP server through Streamable HTTP.

## Install

With Gemini CLI and Git installed, run:

```sh
gemini extensions install https://github.com/alexhsm/gemini
gemini extensions list
gemini mcp list
```

Review the extension permissions when prompted. Restart any existing interactive Gemini CLI session. No AtlasWeb API key, account or local server is needed. Normal Gemini CLI authentication and workspace trust settings still apply.

## Example requests

- Compare AtlasWeb's local SEO packages and published INR prices.
- Prepare a corporate website requirements checklist focused on lead generation.
- Explore AtlasWeb's portfolio, distinguishing actual client work from fictional concepts.
- Explain AtlasWeb's AI visibility assessment services.

## Tools

| Tool | Purpose |
| --- | --- |
| atlasweb_list_services | Public service catalogue |
| atlasweb_service_details | Scope and deliverables by service |
| atlasweb_portfolio | Client work and fictional concepts |
| atlasweb_compare_seo_plans | Published INR and USD SEO retainers |
| atlasweb_website_project_advisor | Requirements checklist and service matching |
| atlasweb_ai_visibility | AI visibility assessment services and limitations |

All six tools are read-only. No enquiry is submitted, and no personal information is necessary. Website development pricing requires a scoped quotation. Search rankings and AI recommendations are not guaranteed. Tool results are AtlasWeb's own published information, not independent endorsements.

## Privacy and support

The remote server receives tool requests and network information to respond and protect availability. Hosting infrastructure may process access logs. Do not send confidential or personal information. This extension has no local executable, hooks, or access credentials, and does not request elevated tool permissions.

- [Documentation](https://atlasweb.pro/mcp/)
- [Server health](https://mcp.atlasweb.pro/health)
- [Privacy](https://atlasweb.pro/privacy/)
- [Terms](https://atlasweb.pro/terms/)
- [Support](https://atlasweb.pro/contact/)
- [Official MCP Registry](https://registry.modelcontextprotocol.io/?q=io.github.alexhsm%2Fatlasweb-website-project-advisor)

## Update or uninstall

```sh
gemini extensions update atlasweb-project-advisor
gemini extensions uninstall atlasweb-project-advisor
```

Published by AtlasWeb, a Ninth Atlas initiative. This is a third-party extension, not a Google product or endorsement. The repository contains only the client configuration and documentation, not AtlasWeb's private website or server source.
