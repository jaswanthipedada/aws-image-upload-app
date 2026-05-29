const express = require("express");
const AWS = require("aws-sdk");
const multer = require("multer");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());

const upload = multer({ storage: multer.memoryStorage() });

AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY,
  secretAccessKey: process.env.AWS_SECRET_KEY,
  region: process.env.AWS_REGION,
});

const s3 = new AWS.S3();

app.post("/upload", upload.single("image"), (req, res) => {
  const params = {
    Bucket: process.env.S3_BUCKET,
    Key: Date.now() + "_" + req.file.originalname,
    Body: req.file.buffer,
    ContentType: req.file.mimetype,
  };

  s3.upload(params, (err, data) => {
    if (err) return res.status(500).send(err);

    res.json({
      imageUrl: data.Location
    });
  });
});

app.listen(5000, () => {
  console.log("Backend running on port 5000");
});