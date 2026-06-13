/*
 * Copyright 2019 Google LLC
 *
 * Use of this source code is governed by a BSD-style license that can be
 * found in the LICENSE file.
 */

#include "include/docs/SkPDFDocument.h"

#include "src/pdf/SkPDFDocumentPriv.h"

#include <emscripten.h>
#include <emscripten/bind.h>
#include "modules/canvaskit/WasmCommon.h"

#include <cstdint>
#include <memory>
#include <string>

using namespace emscripten;
using namespace skia_private;

struct SimplePDFMetadata {
    WASMPointerU8 _title;
    size_t _titleLen;

    WASMPointerU8 _author;
    size_t _authorLen;

    WASMPointerU8 _subject;
    size_t _subjectLen;

    WASMPointerU8 _keywords;
    size_t _keywordsLen;

    WASMPointerU8 _creator;
    size_t _creatorLen;

    SkPDF::DateTime creation;
    SkPDF::DateTime modified;
    SkScalar rasterDPI;
    int encodingQuality;
    int compressionLevel;
};

void loadMetadata(SkPDF::Metadata& result, const SimplePDFMetadata& js) {
    if (js._title) result.fTitle.set(reinterpret_cast<const char*>(js._title), js._titleLen);
    if (js._author) result.fAuthor.set(reinterpret_cast<const char*>(js._author), js._authorLen);
    if (js._subject) result.fSubject.set(reinterpret_cast<const char*>(js._subject), js._subjectLen);
    if (js._keywords)
        result.fKeywords.set(reinterpret_cast<const char*>(js._keywords), js._keywordsLen);
    if (js._creator) result.fCreator.set(reinterpret_cast<const char*>(js._creator), js._creatorLen);

    result.fCreation = js.creation;
    result.fModified = js.modified;
    if (js.rasterDPI >= 0) result.fRasterDPI = js.rasterDPI;
    if (js.encodingQuality >= 0) result.fEncodingQuality = js.encodingQuality;
    if (-1 <= js.compressionLevel && js.compressionLevel <= 9)
        result.fCompressionLevel =
                static_cast<SkPDF::Metadata::CompressionLevel>(js.compressionLevel);
}

class JSPDFDocument {
private:
    SkDynamicMemoryWStream _stream;
    sk_sp<SkDocument> _document;

public:
    JSPDFDocument(const SimplePDFMetadata& jsMetadata) {
        SkPDF::Metadata metadata = SkPDF::Metadata();
        loadMetadata(metadata, jsMetadata);

        _stream = SkDynamicMemoryWStream();
        _document = SkPDF::MakeDocument(&_stream, metadata);
    }

    SkCanvas* beginPage(SkScalar width, SkScalar height, const WASMPointerF32 contentPtr = 0) {
        SkRect* content = reinterpret_cast<SkRect*>(contentPtr);
        return _document->beginPage(width, height, content);
    }

    void endPage() { _document->endPage(); }

    size_t close() {
        _document->close();
        return _stream.bytesWritten();
    }

    void abort() {
    	_document->abort();
    }

    void readResultData(emscripten::val jsBuffer) {
    	sk_sp<SkData> data = _stream.detachAsData();

     	size_t dataSize = data->size();
     	auto dataPtr = reinterpret_cast<const unsigned char*>(data->data());
     	jsBuffer.call<void>("set", emscripten::val(emscripten::typed_memory_view(dataSize, dataPtr)));
    }
};

EMSCRIPTEN_BINDINGS(PDF) {
    value_object<SkPDF::DateTime>("DateTime")
            .field("timeZoneMinutes", &SkPDF::DateTime::fTimeZoneMinutes)
            .field("year", &SkPDF::DateTime::fYear)
            .field("month", &SkPDF::DateTime::fMonth)
            .field("dayOfWeek", &SkPDF::DateTime::fDayOfWeek)
            .field("day", &SkPDF::DateTime::fDay)
            .field("hour", &SkPDF::DateTime::fHour)
            .field("minute", &SkPDF::DateTime::fMinute)
            .field("second", &SkPDF::DateTime::fSecond);

    value_object<SimplePDFMetadata>("PDFMetadata")
            .field("_title", &SimplePDFMetadata::_title)
            .field("_titleLen", &SimplePDFMetadata::_titleLen)
            .field("_author", &SimplePDFMetadata::_author)
            .field("_authorLen", &SimplePDFMetadata::_authorLen)
            .field("_subject", &SimplePDFMetadata::_subject)
            .field("_subjectLen", &SimplePDFMetadata::_subjectLen)
            .field("_keywords", &SimplePDFMetadata::_keywords)
            .field("_keywordsLen", &SimplePDFMetadata::_keywordsLen)
            .field("_creator", &SimplePDFMetadata::_creator)
            .field("_creatorLen", &SimplePDFMetadata::_creatorLen)
            .field("creation", &SimplePDFMetadata::creation)
            .field("modified", &SimplePDFMetadata::modified)
            .field("rasterDPI", &SimplePDFMetadata::rasterDPI)
            .field("encodingQuality", &SimplePDFMetadata::encodingQuality)
            .field("compressionLevel", &SimplePDFMetadata::compressionLevel);

    class_<JSPDFDocument>("PDFDocument")
            .class_function(
                    "_Make",
                    optional_override(
                            [](SimplePDFMetadata jsMetadata) -> std::unique_ptr<JSPDFDocument> {
                                return std::unique_ptr<JSPDFDocument>(
                                        new JSPDFDocument(jsMetadata));
                            }),
                    allow_raw_pointers())
            .function("_beginPage", &JSPDFDocument::beginPage, allow_raw_pointers())
            .function("_endPage", &JSPDFDocument::endPage)
            .function("_close", &JSPDFDocument::close)
            .function("_readResultData", &JSPDFDocument::readResultData)
            .function("_abort", &JSPDFDocument::abort);
}
