-- Cap uploads and allow only voice recordings and common photo formats (no SVG).
update storage.buckets
set file_size_limit = 26214400, -- 25 MB, also the transcription service's limit
    allowed_mime_types = array['audio/*','image/jpeg','image/png','image/webp','image/heic','image/heif']
where id = 'media';
