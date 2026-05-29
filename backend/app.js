const express = require("express");
const AWS = require("aws-sdk");
const multer = require("multer");
const cors = require("cors");

require("dotenv").config(); // IMPORTANT: must be at top

const app = express();
app.use(cors());

const upload = multer({ storage: multer.memoryStorage() });

AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY,
  secretAccessKey: process.env.AWS_SECRET_KEY,
  region: "ap-south-1",
});

const s3 = new AWS.S3();

// Upload API
app.post("/upload", upload.single("file"), (req, res) => {
  const params = {
    Bucket: "jassu-image-upload-app",
    Key: Date.now() + "-" + req.file.originalname,
    Body: req.file.buffer,
    ContentType: req.file.mimetype,
  };

  s3.upload(params, (err, data) => {
    if (err) return res.status(500).send(err);
    res.send(data);
  });
});

// Get Images API
app.get("/images", (req, res) => {
  const params = { Bucket: "jassu-image-upload-app" };

  s3.listObjectsV2(params, (err, data) => {
    if (err) return res.status(500).send(err);

    const urls = data.Contents.map(
      item => `https://${params.Bucket}.s3.amazonaws.com/${item.Key}`
    );

    res.send(urls);
  });
});

app.listen(3000, () => console.log("Server running on port 3000"));