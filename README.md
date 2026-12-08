# Trailhead Handbook RAG

A retrieval-augmented question answering demo for a fictional outdoor retailer. BM25 ranks handbook passages, and a quantized Qwen model uses up to three excerpts to generate an answer in a browser worker. The interface displays the original passages. An unrelated query with no matching tokens never calls the model.

Run `python -m http.server 8000 --directory site` and open http://localhost:8000. Run `node --test` to test retrieval. The first answer downloads public model weights from Hugging Face. No API key is required.

GitHub Actions tests incoming changes and deploys the static site to GitHub Pages from main. For a fork, select GitHub Actions as the Pages source. This example targets short English questions. Check the retrieved excerpts when an answer seems uncertain.
