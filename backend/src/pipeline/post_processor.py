# -*- coding: utf-8 -*-

"""
Post-Processing Video Pipeline
Processes generated clips using FFmpeg and MoviePy:
- Crops and scales to 9:16 (1080x1920) vertical video
- Overlays background ambient audio
- Adds beautiful text overlays showing stretch names and hold instructions
- Integrates fade-in and fade-out transitions
- Implements a solid, self-contained mock mode to generate valid MP4 placeholder clips
"""

import os
import subprocess
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("PostProcessor")


class PostProcessor:
    def __init__(self, config=None):
        """
        Initialize the post processor.
        
        Args:
            config (dict, optional): Dict containing paths and settings.
        """
        self.config = config or {}
        self.mock_mode = self.config.get("mock_mode", True)
        self.default_font = self.config.get(
            "font_path", 
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
        )
        if not os.path.exists(self.default_font):
            self.default_font = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

    def process_clip(self, input_video_path, output_path, stretch_name, hold_duration, audio_track_path=None):
        """
        Main entry point for processing a clip.
        Crops/scales to 9:16, overlays audio, and adds text overlays with transitions.
        """
        logger.info(f"Processing video {input_video_path} to {output_path}")
        
        if self.mock_mode:
            logger.info("Mock mode enabled. Generating mock video clip.")
            return self.generate_mock_clip(output_path, stretch_name, hold_duration, audio_track_path)

        # Real moviepy/ffmpeg pipeline
        return self._process_real_clip(input_video_path, output_path, stretch_name, hold_duration, audio_track_path)

    def generate_mock_clip(self, output_path, stretch_name, hold_duration, audio_track_path=None):
        """
        Generates a 9:16 high-quality MP4 placeholder file with text overlay
        representing the stretch and hold instructions.
        """
        logger.info(f"Generating mock clip for {stretch_name} ({hold_duration}s)...")
        os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
        
        # Determine background color for aesthetic variety based on stretch name
        colors = ["0x1E1E2E", "0x2E3440", "0x1A1C1E", "0x2B2D42"]
        bg_color = colors[abs(hash(stretch_name)) % len(colors)]
        
        # Construct the FFmpeg filter graph for overlaying text on generated video
        filter_graph = (
            f"drawtext=text='FLEXAI STUDIOS':fontfile={self.default_font}:fontsize=40:fontcolor=0xE0E0E0:"
            f"x=(w-text_w)/2:y=200,"
            f"drawtext=text='{stretch_name.upper()}':fontfile={self.default_font}:fontsize=64:fontcolor=white:"
            f"x=(w-text_w)/2:y=(h-text_h)/2-100,"
            f"drawtext=text='HOLD FOR {hold_duration} SECONDS':fontfile={self.default_font}:fontsize=48:fontcolor=0x00FFCC:"
            f"x=(w-text_w)/2:y=(h-text_h)/2+50,"
            f"drawtext=text='Breathe Deeply & Relax':fontfile={self.default_font}:fontsize=36:fontcolor=0xA0A0A0:"
            f"x=(w-text_w)/2:y=(h-text_h)/2+150,"
            f"fade=t=in:st=0:d=1,fade=t=out:st={hold_duration-1}:d=1"
        )
        
        # Command to construct mock video using lavfi color source
        cmd = [
            "ffmpeg", "-y",
            "-f", "lavfi", "-i", f"color=c={bg_color}:s=1080x1920:r=30:d={hold_duration}",
        ]
        
        if audio_track_path and os.path.exists(audio_track_path):
            cmd.extend(["-i", audio_track_path])
            # Map input audio track and mix/trim
            cmd.extend([
                "-filter_complex", f"[0:v]{filter_graph}[v]",
                "-map", "[v]",
                "-map", "1:a",
                "-shortest"
            ])
        else:
            # Use synthetic silent audio if no track path specified
            cmd.extend(["-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo"])
            cmd.extend([
                "-filter_complex", f"[0:v]{filter_graph}[v]",
                "-map", "[v]",
                "-map", "1:a"
            ])
            
        cmd.extend([
            "-c:v", "libx264",
            "-preset", "medium",
            "-crf", "18",
            "-pix_fmt", "yuv420p",
            "-t", str(hold_duration),
            output_path
        ])
        
        logger.info(f"Running FFmpeg: {' '.join(cmd)}")
        try:
            subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            logger.info(f"Successfully generated mock clip: {output_path}")
            return True
        except subprocess.CalledProcessError as e:
            logger.error(f"FFmpeg failed: {e.stderr.decode()}")
            raise RuntimeError(f"FFmpeg failed to generate mock clip: {e.stderr.decode()}")

    def _process_real_clip(self, input_video_path, output_path, stretch_name, hold_duration, audio_track_path=None):
        """
        Processes a real input video (scales/crops to 9:16, adds text overlay, audio, and transitions).
        """
        logger.info(f"Processing real clip: {input_video_path}")
        os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)

        # Scale to 9:16 with crop, apply fade-in, fade-out, and add professional text
        filter_graph = (
            # 1. Scale and crop to exactly 1080x1920 (9:16)
            "scale=eval=frame:w='if(gte(iw/ih,1080/1920),-1,1080)':h='if(gte(iw/ih,1080/1920),1920,-1)',"
            "crop=1080:1920,"
            # 2. Fade in/out video transitions
            f"fade=t=in:st=0:d=1,fade=t=out:st={hold_duration-1}:d=1,"
            # 3. Add beautiful bottom text box overlay
            f"drawtext=text='{stretch_name}':fontfile={self.default_font}:fontsize=54:fontcolor=white:"
            f"box=1:boxcolor=black@0.6:boxborderw=20:x=(w-text_w)/2:y=h-350,"
            f"drawtext=text='Hold for {hold_duration}s':fontfile={self.default_font}:fontsize=40:fontcolor=0x00FFCC:"
            f"box=1:boxcolor=black@0.6:boxborderw=10:x=(w-text_w)/2:y=h-230"
        )

        cmd = [
            "ffmpeg", "-y",
            "-i", input_video_path
        ]

        if audio_track_path and os.path.exists(audio_track_path):
            cmd.extend(["-i", audio_track_path])
            cmd.extend([
                "-filter_complex", f"[0:v]{filter_graph}[v]",
                "-map", "[v]",
                "-map", "1:a",
                "-shortest"
            ])
        else:
            cmd.extend([
                "-vf", filter_graph,
                "-c:a", "copy"  # Maintain original audio if no specific track provided
            ])

        cmd.extend([
            "-c:v", "libx264",
            "-preset", "medium",
            "-crf", "18",
            "-pix_fmt", "yuv420p",
            "-t", str(hold_duration),
            output_path
        ])

        logger.info(f"Running FFmpeg: {' '.join(cmd)}")
        try:
            subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            logger.info(f"Successfully processed clip: {output_path}")
            return True
        except subprocess.CalledProcessError as e:
            logger.error(f"FFmpeg failed processing real clip: {e.stderr.decode()}")
            raise RuntimeError(f"FFmpeg processing failed: {e.stderr.decode()}")


if __name__ == "__main__":
    # Test execution
    pp = PostProcessor({"mock_mode": True})
    test_out = "/home/team/shared/src/pipeline/test_mock_output.mp4"
    pp.process_clip(None, test_out, "Downward-Facing Dog", 15)
    print(f"Generated test mock file at: {test_out}")
