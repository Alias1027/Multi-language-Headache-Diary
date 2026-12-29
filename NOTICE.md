# Third-party notices and provenance — 0.8.2

- **QR Code generator library**, Project Nayuki, MIT license. Vendored `public/vendor/qrcodegen.js`, retrieved 2026-10-10 from https://www.nayuki.io/res/qr-code-generator-library/qrcodegen.js . Original copyright/license header is retained. Only modification: append `export { qrcodegen };` for ES-module loading. No runtime CDN dependency.
- **Node.js 24.19.0 Windows x64**, supplied in the separate portable bundle `runtime/node.exe`. Complete Node and bundled third-party license text is `runtime/LICENSE-node.txt`, obtained from https://raw.githubusercontent.com/nodejs/node/v24.19.0/LICENSE . SHA256 is listed in the delivery checksums. Source repository excludes the runtime binary.
- App source, new project documentation and purely synthetic fixtures in this release use the root personal noncommercial source-available license. Previously granted rights in older releases remain unaffected. Clinical guidelines and linked references retain their original rights and are cited, not redistributed as licensed code. System fonts are not bundled.
- No code was copied from the earlier headache-diary project comparison repositories. The FHIR mapping is a local example with project-owned identifiers, not an implementation-guide conformance claim.

This software was implemented with AI assistance from the user's clinical/product requirements. Independent clinical review, translation review, security review and patient studies remain pending. No fabricated contributors, institutions or outcomes are listed.


The optional ASR adapter example is original integration code. No faster-whisper package, model weights, training data or recorded human speech is redistributed in this bundle. Installers must review the chosen package/model licenses separately. The UI audio check used a locally generated one-second sine wave, not patient speech.

## [Assessment 0.5](docs/ASSESSMENT_05.md)

Assessment 0.5, module 11. The two sleep questions adapt items 7 and 3 of the Sleep Condition Indicator (SCI-02), © Sleepio Limited. [Espie et al., BMJ Open (2014)](https://doi.org/10.1136/bmjopen-2013-004183), Acknowledgments. The instrument is licensed under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). Changes include Chinese and English wording, order and digital layout. The project license does not limit rights granted by that license. Commercial use of these items requires separate clearance from the rights holder.

Module 12 uses [GAD-2](https://www.ncbi.nlm.nih.gov/books/NBK92248/) and [PHQ-2](https://cde.nlm.nih.gov/formView?tinyId=XJzVz1TZDe) items developed by Robert L. Spitzer, Janet B. W. Williams, Kurt Kroenke and colleagues with an educational grant from Pfizer Inc. See [Pfizer’s public access statement](https://www.pfizer.com/news/press-release/press-release-detail/pfizer_to_offer_free_public_access_to_mental_health_assessment_tools_to_improve_diagnosis_and_patient_care). The bilingual presentation is a review draft. No endorsement or independent validation of this implementation is implied.
