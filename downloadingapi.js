const fs = require("fs"); // For createReadStream
const fsPromises = require("fs").promises; // For async file operations
const { spawn } = require("child_process");
const path = require("path");

async function startServer(req, res) {
  const { deviceId, START_TIME, END_TIME } = req.body;

  if (!deviceId || !START_TIME || !END_TIME) {
    return res.status(400).send("Missing required parameters");
  }

  const REC_DIR = path.resolve(
    `/workspace/monibuca/record/mp4/DVR/${deviceId}`
  );
  // console.log("Checking directory:", REC_DIR);

  try {
    // ✅ Corrected `fs.readdir` usage
    const segmentFiles = await fsPromises.readdir(REC_DIR);
    const filteredSegments = segmentFiles
      .filter((file) => file.endsWith(".mp4"))
      .sort()
      .filter((file) => {
        const fileEpoch = parseInt(file.split(".")[0], 10);
        return fileEpoch >= START_TIME && fileEpoch <= END_TIME;
      });

    if (filteredSegments.length === 0) {
      return res.status(404).send("No matching MP4 files found");
    }

    // Create a file list for FFmpeg concatenation
    const listFilePath = path.join(REC_DIR, "file_list.txt");
    const listContent = filteredSegments
      .map((file) => `file '${path.join(REC_DIR, file)}'`)
      .join("\n");
    await fsPromises.writeFile(listFilePath, listContent);

    // console.log(`Merging ${filteredSegments.length} MP4 files...`);

    const outputFilePath = path.join(REC_DIR, "merged_video.mp4");

    // Spawn FFmpeg process for merging
    const ffmpegProcess = spawn("ffmpeg", [
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      listFilePath,
      "-c",
      "copy",
      "-movflags",
      "frag_keyframe+empty_moov",
      "-f",
      "mp4",
      outputFilePath,
      "-hide_banner",
      "-loglevel",
      "error",
    ]);

    res.setHeader("Content-Type", "video/mp4");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=merged_video.mp4"
    );

    ffmpegProcess.stdout.on("data", (chunk) => {
      res.write(chunk);
    });

    ffmpegProcess.stdout.on("end", () => {
      res.end();
    });

    ffmpegProcess.on("error", (err) => {
      console.error("Error executing FFmpeg command:", err);
      res.status(500).send("Error executing FFmpeg command");
    });
  } catch (err) {
    console.error("Error:", err);
    res.status(500).send("Internal Server Error");
  }
}
async function startServerForMobile(req, res) {
  const { deviceId, START_TIME, END_TIME } = req.query;

  if (!deviceId || !START_TIME || !END_TIME) {
    return res.status(400).send("Missing required parameters");
  }

  const Rec_DIR = `/workspace/monibuca/record/mp4/DVR/${deviceId}`;

  try {
    const files = await fs.readdir(Rec_DIR);
    const filteredFiles = files
      .filter((file) => file.endsWith(".mp4"))
      .sort()
      .filter((file) => {
        const fileEpoch = parseInt(file.split("-")[5], 10);
        return fileEpoch >= START_TIME && fileEpoch <= END_TIME;
      });

    if (filteredFiles.length === 0) {
      return res.status(404).send("No matching MP4 files found");
    }
    const listFilePath = path.join(Rec_DIR, "file_list.txt");
    const listContent = filteredFiles
      .map((file) => `file '${path.join(Rec_DIR, file)}'`)
      .join("\n");
    await fs.writeFile(listFilePath, listContent);

    // console.log(`Merging ${filteredFiles.length} MP4 files...`);

    const ffmpegProcess = spawn("ffmpeg", [
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      listFilePath,
      "-c",
      "copy",
      "-movflags",
      "frag_keyframe+empty_moov",
      "-f",
      "mp4",
      "pipe:1",
      "-hide_banner",
      "-loglevel",
      "error",
    ]);

    // Set response headers for streaming
    res.setHeader("Content-Type", "video/mp4");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="merged_video.mp4"'
    );

    // Pipe FFmpeg output to response
    ffmpegProcess.stdout.pipe(res);

    ffmpegProcess.on("close", async (code) => {
      // console.log(`FFmpeg process exited with code ${code}`);
      await fs.unlink(listFilePath); // Cleanup the temporary file list
    });

    ffmpegProcess.on("error", (err) => {
      console.error("Error executing FFmpeg command:", err);
      res.status(500).send("Error merging MP4 files");
    });
  } catch (err) {
    console.error("Error:", err);
    res.status(500).send("Internal Server Error");
  }
}

module.exports = {
  startServer,
  startServerForMobile,
};
