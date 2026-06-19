# -*- coding: utf-8 -*-

"""
Video Generation API Client
Provides a pluggable, modular architecture supporting multiple AI Video Generator APIs:
- Runway Gen-3
- Luma Dream Machine
- Kling AI
Includes a robust mock mode that seamlessly couples with the PostProcessor to generate
valid, high-quality test video clips down-the-line.
"""

import os
import yaml
import time
import logging
import requests
from abc import ABC, abstractmethod
from .prompts import generate_prompt
from .post_processor import PostProcessor

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("VideoGenerator")


class VideoGeneratorBackend(ABC):
    """Abstract base class for all pluggable video generation backends."""
    
    def __init__(self, config):
        self.config = config or {}
        self.api_key = os.environ.get(self.get_api_key_env_var(), "")
        
    @abstractmethod
    def get_api_key_env_var(self):
        """Return the environment variable name holding the API key."""
        pass
        
    @abstractmethod
    def generate_video_async(self, prompt, aspect_ratio="9:16"):
        """Initiate video generation task on the remote API and return a task ID."""
        pass

    @abstractmethod
    def poll_task_status(self, task_id):
        """Poll the status of the video generation task. Returns (status, video_url)."""
        pass


class RunwayBackend(VideoGeneratorBackend):
    def get_api_key_env_var(self):
        return "RUNWAY_API_KEY"

    def generate_video_async(self, prompt, aspect_ratio="9:16"):
        logger.info(f"[Runway Gen-3] Initiating generation. Aspect: {aspect_ratio}")
        if not self.api_key:
            logger.warning("[Runway] No API key found. Operating in Dry Run mode.")
            return "runway-dryrun-task-12345"
            
        endpoint = self.config.get("api", {}).get("runway", {}).get("endpoint", "")
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "X-Runway-Version": "2024-11-06",
            "Content-Type": "application/json"
        }
        payload = {
            "promptText": prompt,
            "model": self.config.get("api", {}).get("runway", {}).get("model", "gen3a_turbo"),
            "ratio": aspect_ratio,
            "duration": 5  # Default short preview
        }
        try:
            response = requests.post(endpoint, headers=headers, json=payload, timeout=10)
            response.raise_for_status()
            return response.json().get("id")
        except Exception as e:
            logger.error(f"[Runway] API generation failed: {e}")
            raise

    def poll_task_status(self, task_id):
        if "dryrun" in task_id:
            return "completed", "https://flexai-studios.shared/assets/mock_runway_clip.mp4"
            
        endpoint = f"{self.config.get('api', {}).get('runway', {}).get('endpoint', '')}/{task_id}"
        headers = {"Authorization": f"Bearer {self.api_key}"}
        try:
            response = requests.get(endpoint, headers=headers, timeout=5)
            response.raise_for_status()
            data = response.json()
            status = data.get("status", "pending").lower()
            url = data.get("videoUrl") if status == "completed" else None
            return status, url
        except Exception as e:
            logger.error(f"[Runway] Status poll failed for {task_id}: {e}")
            return "failed", None


class LumaBackend(VideoGeneratorBackend):
    def get_api_key_env_var(self):
        return "LUMA_API_KEY"

    def generate_video_async(self, prompt, aspect_ratio="9:16"):
        logger.info(f"[Luma Dream Machine] Initiating generation. Aspect: {aspect_ratio}")
        if not self.api_key:
            logger.warning("[Luma] No API key found. Operating in Dry Run mode.")
            return "luma-dryrun-task-54321"

        endpoint = self.config.get("api", {}).get("luma", {}).get("endpoint", "")
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        payload = {
            "prompt": prompt,
            "aspect_ratio": aspect_ratio,
            "expand_prompt": False
        }
        try:
            response = requests.post(f"{endpoint}/generations", headers=headers, json=payload, timeout=10)
            response.raise_for_status()
            return response.json().get("id")
        except Exception as e:
            logger.error(f"[Luma] API generation failed: {e}")
            raise

    def poll_task_status(self, task_id):
        if "dryrun" in task_id:
            return "completed", "https://flexai-studios.shared/assets/mock_luma_clip.mp4"

        endpoint = f"{self.config.get('api', {}).get('luma', {}).get('endpoint', '')}/generations/{task_id}"
        headers = {"Authorization": f"Bearer {self.api_key}"}
        try:
            response = requests.get(endpoint, headers=headers, timeout=5)
            response.raise_for_status()
            data = response.json()
            state = data.get("state", "pending").lower()
            url = data.get("assets", {}).get("video") if state == "completed" else None
            return state, url
        except Exception as e:
            logger.error(f"[Luma] Status poll failed for {task_id}: {e}")
            return "failed", None


class KlingBackend(VideoGeneratorBackend):
    def get_api_key_env_var(self):
        return "KLING_API_KEY"

    def generate_video_async(self, prompt, aspect_ratio="9:16"):
        logger.info(f"[Kling AI] Initiating generation. Aspect: {aspect_ratio}")
        if not self.api_key:
            logger.warning("[Kling] No API key found. Operating in Dry Run mode.")
            return "kling-dryrun-task-99999"

        endpoint = self.config.get("api", {}).get("kling", {}).get("endpoint", "")
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        # Standardize 9:16 values
        aspect_val = "9:16" if aspect_ratio == "9:16" else "16:9"
        payload = {
            "prompt": prompt,
            "model": self.config.get("api", {}).get("kling", {}).get("model", "kling-v1"),
            "aspect_ratio": aspect_val,
            "duration": 5
        }
        try:
            response = requests.post(endpoint, headers=headers, json=payload, timeout=10)
            response.raise_for_status()
            return response.json().get("data", {}).get("task_id")
        except Exception as e:
            logger.error(f"[Kling] API generation failed: {e}")
            raise

    def poll_task_status(self, task_id):
        if "dryrun" in task_id:
            return "completed", "https://flexai-studios.shared/assets/mock_kling_clip.mp4"

        endpoint = f"{self.config.get('api', {}).get('kling', {}).get('endpoint', '')}/{task_id}"
        headers = {"Authorization": f"Bearer {self.api_key}"}
        try:
            response = requests.get(endpoint, headers=headers, timeout=5)
            response.raise_for_status()
            data = response.json().get("data", {})
            task_status = data.get("task_status", "processing").lower()
            
            # Map Kling status to unified status
            status = "completed" if task_status == "success" else "failed" if task_status in ["failed", "cancelled"] else "pending"
            url = data.get("video_result") if status == "completed" else None
            return status, url
        except Exception as e:
            logger.error(f"[Kling] Status poll failed for {task_id}: {e}")
            return "failed", None


class VideoGenerationClient:
    def __init__(self, config_path="/home/team/shared/config/config.yaml"):
        """Initialize pipeline coordinator with local config file."""
        self.config_path = config_path
        self.config = self._load_config()
        self.mock_mode = self.config.get("pipeline", {}).get("mock_mode", True)
        self.output_dir = self.config.get("pipeline", {}).get("output_dir", "/home/team/shared/output")
        
        # Instantiate backend mappings
        self.backends = {
            "runway": RunwayBackend(self.config),
            "luma": LumaBackend(self.config),
            "kling": KlingBackend(self.config)
        }
        
        # Instantiate local post processor
        post_proc_config = {
            "mock_mode": self.mock_mode,
            "font_path": self.config.get("post_processing", {}).get("font_path")
        }
        self.post_processor = PostProcessor(post_proc_config)

    def _load_config(self):
        if os.path.exists(self.config_path):
            with open(self.config_path, "r") as f:
                return yaml.safe_load(f)
        logger.warning(f"Config file not found at {self.config_path}. Using hardcoded defaults.")
        return {"pipeline": {"mock_mode": True, "output_dir": "/home/team/shared/output"}}

    def generate_stretch_video(self, stretch_id, wear_color=None, environment=None, backend_name="runway"):
        """
        Main interface to generate a final high-quality processed video clip for a stretch.
        
        Args:
            stretch_id (str): The unique ID of the stretch.
            wear_color (str, optional): Color of athleisure wear.
            environment (str, optional): Environment background setting.
            backend_name (str): Backend selection ('runway', 'luma', 'kling').
            
        Returns:
            str: Path to the generated, fully-processed 9:16 MP4 video file.
        """
        backend_name = backend_name.lower()
        if backend_name not in self.backends:
            raise ValueError(f"Unsupported backend: {backend_name}. Choose from: {list(self.backends.keys())}")
            
        backend = self.backends[backend_name]
        prompt_data = generate_prompt(stretch_id, wear_color, environment)
        prompt_text = prompt_data["prompt"]
        stretch_name = prompt_data["stretch_name"]
        
        logger.info(f"--- Starting Video Generation Process ---")
        logger.info(f"Stretch Name: {stretch_name}")
        logger.info(f"Selected Backend: {backend_name}")
        logger.info(f"Render Prompt: {prompt_text}")
        
        video_filename = f"{stretch_id}_{backend_name}_{int(time.time())}.mp4"
        output_filepath = os.path.join(self.output_dir, video_filename)
        
        if self.mock_mode:
            logger.info("Mock Mode active. Routing generation to Mock PostProcessor.")
            hold_duration = self.config.get("pipeline", {}).get("video_settings", {}).get("default_duration_sec", 15)
            # The PostProcessor generates a valid high-quality clip
            self.post_processor.process_clip(
                input_video_path=None,
                output_path=output_filepath,
                stretch_name=stretch_name,
                hold_duration=hold_duration
            )
            return output_filepath
            
        # Real pipeline sequence
        task_id = backend.generate_video_async(prompt_text, aspect_ratio="9:16")
        logger.info(f"Generation task started. Task ID: {task_id}. Polling for status...")
        
        # Poll for completion (simplified block)
        max_poll_attempts = 30
        poll_interval_sec = 10
        video_url = None
        
        for attempt in range(max_poll_attempts):
            time.sleep(poll_interval_sec)
            status, url = backend.poll_task_status(task_id)
            logger.info(f"Poll attempt {attempt+1}/{max_poll_attempts}: Status = {status}")
            
            if status == "completed":
                video_url = url
                break
            elif status in ["failed", "cancelled"]:
                raise RuntimeError(f"Video generation task {task_id} failed on the backend.")
                
        if not video_url:
            raise TimeoutError(f"Video generation timed out on the backend {backend_name} for task {task_id}.")
            
        # Download the video from URL to temporary location
        temp_input_path = os.path.join("/tmp", f"raw_{video_filename}")
        logger.info(f"Downloading raw video from: {video_url} to {temp_input_path}")
        
        # Simulating download for dry run or handling actual requests
        if "dryrun" in task_id:
            # Generate a mock file as fallback
            logger.info("Dry run asset download. Creating temporary colored base.")
            self.post_processor.generate_mock_clip(temp_input_path, stretch_name, 5)
        else:
            response = requests.get(video_url, stream=True)
            response.raise_for_status()
            with open(temp_input_path, "wb") as f:
                for chunk in response.iter_content(chunk_size=8192):
                    f.write(chunk)
                    
        # Apply post-processing overlays and audio
        logger.info("Applying post-processing overlays...")
        hold_duration = self.config.get("pipeline", {}).get("video_settings", {}).get("default_duration_sec", 15)
        self.post_processor.process_clip(
            input_video_path=temp_input_path,
            output_path=output_filepath,
            stretch_name=stretch_name,
            hold_duration=hold_duration
        )
        
        # Clean up temporary file
        if os.path.exists(temp_input_path):
            os.remove(temp_input_path)
            
        logger.info(f"Successfully finalized pipeline. Video saved at: {output_filepath}")
        return output_filepath


if __name__ == "__main__":
    client = VideoGenerationClient()
    # Test generation for Cobra Stretch using Runway backend in mock mode
    video_path = client.generate_stretch_video("cobra_stretch", backend_name="runway")
    print(f"\nFinal Video Clip Created: {video_path}")
