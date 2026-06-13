(function (CanvasKit) {
	var E_CLOSED_DOCUMENT = 'Document is closed';

	// Initialize after module load
	CanvasKit._extraInitializations = CanvasKit._extraInitializations || [];
	CanvasKit._extraInitializations.push(function () {
		/** @param {number} width @param {number} height @param {CanvasKit.Rect} [contentRect] */
		CanvasKit.PDFDocument.prototype.beginPage = function (width, height, contentRect) {
			if (this._closed) throw new Error(E_CLOSED_DOCUMENT);

			this._beginPage(width, height, contentRect);
		};

		CanvasKit.PDFDocument.prototype.endPage = function () {
			if (this._closed) throw new Error(E_CLOSED_DOCUMENT);

			this._endPage();
		};

		CanvasKit.PDFDocument.prototype.close = function () {
			if (this._closed) throw new Error(E_CLOSED_DOCUMENT);

			this._closed = true;
			const result = new Uint8Array(this._close());
			this._readResultData(result);
			return result;
		};

		CanvasKit.PDFDocument.prototype.abort = function () {
			if (this._closed) throw new Error(E_CLOSED_DOCUMENT);

			this._closed = true;
			this._abort();
		};
	});

	/** @typedef {{title: string; author: string; subject: string; keywords: string; creator: string; creation: Date; modified: Date; rasterDPI: number; encodingQuality: number; compressionLevel: -1 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7| 8 | 9}} PDFMetadata */

	/** @param {PDFMetadata} metadata */
	CanvasKit.MakePDFDocument = function (metadata) {
		if (metadata['_deleted']) throw new Error('This metadata object is deleted');

		var result = CanvasKit.PDFDocument._Make(metadata);
		metadata.delete();
		return result;
	};

	CanvasKit.PDFMetadata = function (s) {
		var title = storeString(s, 'title');
		var author = storeString(s, 'author');
		var subject = storeString(s, 'subject');
		var keywords = storeString(s, 'keywords');
		var creator = storeString(s, 'creator');

		function free() {
			if (s['_deleted']) return;

			s['_deleted'] = true;
			if (title) {
				CanvasKit._free(title);
				title = null;
			}
			if (author) {
				CanvasKit._free(author);
				author = null;
			}
			if (subject) {
				CanvasKit._free(subject);
				subject = null;
			}
			if (keywords) {
				CanvasKit._free(keywords);
				keywords = null;
			}
			if (creator) {
				CanvasKit._free(creator);
				creator = null;
			}
		}

		s['creation'] = dateTime(s['creation'] || new Date());
		s['modified'] = dateTime(s['modified'] || new Date());
		s['rasterDPI'] = s['rasterDPI'] || 72.0;
		s['encodingQuality'] = s['encodingQuality'] || 101;
		s['compressionLevel'] = s['compressionLevel'] || -1;
		s['delete'] = free;
		return s;
	};

	/** @param {Record<string, any>} target @param {string} key @param {string} value */
	function storeString(target, key) {
		var str = target[key];
		var ptr = '_' + key;
		var len = ptr + 'Len';

		if (typeof str == 'string') {
			target[ptr] = stringToNewUTF8(str);
			target[len] = lengthBytesUTF8(str) + 1;
		} else {
			target[ptr] = nullptr;
			target[len] = 0;
		}
		return target[ptr];
	}

	/** @param {Date | null} [date] */
	function dateTime(date) {
		var result = {
			['timeZoneMinutes']: 0,
			['year']: 0,
			['month']: 0,
			['dayOfWeek']: 0,
			['day']: 0,
			['hour']: 0,
			['minute']: 0,
			['second']: 0
		};
		if (date instanceof Date) {
			result['timeZoneMinutes'] = date.getTimezoneOffset();
			result['year'] = date.getFullYear();
			result['month'] = date.getMonth() + 1;
			result['dayOfWeek'] = date.getDay();
			result['day'] = date.getDate();
			result['hour'] = date.getHours();
			result['minute'] = date.getMinutes();
			result['second'] = date.getSeconds();
		}

		return result;
	}
})(Module);
