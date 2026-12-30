# Annotation

**A local-first workspace for image annotation and examiner-led handwritten paper review.**

[**Try the live demo →**](https://annotation-eosin.vercel.app/)

Annotation is a browser-based tool for organizing image datasets, drawing bounding boxes, assigning label classes, and exporting computer-vision datasets. It also includes an examiner-led paper review workspace for viewing scanned answer sheets, entering question-wise marks, and recording feedback. Files are processed in the browser; there is no grading automation or server-side file upload.

> Status: early development / MVP. The current release focuses on image-level bounding-box annotation and a first examiner-led paper-review workflow. Review the roadmap before relying on it for production dataset pipelines.

## Features

- Add multiple JPG, PNG, and WEBP images.
- Draw and select bounding boxes on an image.
- Create and switch between label classes.
- Inspect normalized box coordinates and delete selected annotations.
- Undo the most recent annotation changes with `Ctrl/⌘ + Z`.
- Export a COCO-style JSON document or a YOLO dataset ZIP with images, per-image labels, and a `data.yaml` manifest.
- Responsive workspace with dataset summary and keyboard shortcuts.\n- Paper review workspace with PDF/image previews, student and exam details, editable question-wise marks, feedback, totals, and JSON/CSV exports.\n- Local draft autosave for paper-review metadata and marks in browser storage.
- Local-first processing: images and annotations are saved in this browser using IndexedDB and restored on return.

## Quick start

Requirements: Node.js 20.19+ or 22.12+, and npm.

```bash
git clone https://github.com/viomborsadiya/Annotation.git
cd Annotation
npm ci
npm run dev
```

Open the local URL printed by Vite. To create a production build:

```bash
npm run lint
npm run build
npm run preview
```

## How to use

1. Select **Add images** and choose one or more images.
2. Choose a label class in the left sidebar.
3. Click and drag on the image to create a bounding box.
4. Select a box to inspect or change its label; press **Delete** to remove it.
5. Export the dataset as COCO JSON or YOLO text labels.

### Export notes

- **COCO JSON** contains image metadata, category definitions, and bounding boxes in pixel coordinates `[x, y, width, height]`.
- **YOLO** contains normalized `class_id center_x center_y width height` values. The current MVP downloads one text document with image-name separators; a future dataset packaging workflow will emit one label file per image and a `data.yaml` manifest.

See [docs/annotation-formats.md](docs/annotation-formats.md) for details and limitations.

## Privacy and data handling

The image-annotation workspace uses the browser File API and IndexedDB. Images and annotations are stored locally in this browser on this device; they are not uploaded to an application server. The paper-review workspace stores its draft metadata and marks in browser local storage; uploaded paper files remain available only for the current browser session and are not sent to a server. The project is restored when you reopen the app in the same browser profile. Clearing site data, using a different browser or device, or losing the browser profile can remove the saved project. There is no account system, analytics, or remote image storage. Export your dataset regularly and keep an independent backup.

## Project principles

- **Useful before flashy:** prioritize reliable annotation workflows and interoperable exports.
- **Local-first by default:** keep dataset content on the user's device unless an explicit sync feature is introduced.
- **Transparent limitations:** document what is implemented, what is experimental, and what is planned.
- **Open collaboration:** welcome bug reports, reproducible examples, tests, and focused pull requests.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening an issue or pull request. Please include reproduction steps for bugs and tests for behavior changes where practical.

## Security

Please see [SECURITY.md](SECURITY.md) for responsible vulnerability reporting.

## Roadmap

See [ROADMAP.md](ROADMAP.md) for planned work. Roadmap items are intentions, not shipped features.

## License

Distributed under the [MIT License](LICENSE).
