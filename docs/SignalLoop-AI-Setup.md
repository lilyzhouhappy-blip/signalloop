# SignalLoop AI setup

Content Studio supports OpenAI, DeepSeek and a custom OpenAI-compatible service. Users choose their provider, model, channel, output language and text/image format in the English UI. Models are configured per provider on the server. No secret key is returned to the browser.

Add the relevant variables to the local `.env`, then restart the backend. Keep actual keys out of version control and chat messages.

| Provider | Credentials | Text models | Image models |
| --- | --- | --- | --- |
| OpenAI | `OPENAI_API_KEY` | `SIGNALLOOP_OPENAI_TEXT_MODELS`, default `gpt-4.1-mini` | `SIGNALLOOP_OPENAI_IMAGE_MODELS`, default `gpt-image-1` |
| DeepSeek | `DEEPSEEK_API_KEY` | `SIGNALLOOP_DEEPSEEK_TEXT_MODELS`, default `deepseek-chat` | Not supported by this adapter |
| Custom | `SIGNALLOOP_CUSTOM_API_KEY` and `SIGNALLOOP_CUSTOM_BASE_URL` | `SIGNALLOOP_CUSTOM_TEXT_MODELS` | Optional `SIGNALLOOP_CUSTOM_IMAGE_MODELS` |

Model variables accept comma-separated IDs. The custom service must implement OpenAI chat-completions JSON-object responses for text, and return `b64_json` from the image generation API for images. Its display name can be set with `SIGNALLOOP_CUSTOM_NAME`.

Text generation returns a preview for review before saving to the content database. Image generation returns a downloadable preview; storing generated images in the shared media library is still planned. Generation metadata is displayed in the preview; durable prompt/version history remains a follow-up task.

Configured provider calls use the operator's API account and normal provider charges. Missing credentials disable generation in the interface. Credentials alone do not prove a model is available: the API reports an error if a model is unsupported or the provider rejects a request.

No live paid generation was performed during this implementation because no API keys were configured. Integration checks verify configuration reporting, authentication and the unconfigured-provider error path.
