import multer from "multer";

const storage = multer.diskStorage({
  destination: "/mnt/tmp/uploads",
  filename: (_req, file, cb) => {
    return cb(null, `${file.fieldname}_${Date.now()}`);
  },
});

const uploadMiddleware = multer({ storage });

export default uploadMiddleware;
