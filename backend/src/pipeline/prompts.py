# -*- coding: utf-8 -*-

"""
Prompt Template Engine
Generates hyper-realistic and consistent fitness & yoga prompts based on
stretch types, wear colors, and environments.
"""

import random
from .stretches import STRETCHES, get_stretch_by_id

# Authoritative Base Template
BASE_TEMPLATE = (
    "A realistic, high-resolution AI fitness model, athletic build, "
    "wearing a coordinated {color} sports bra and spandex shorts, "
    "performing a {stretch_name} sequence, smooth motion, high frame rate, "
    "{environment}, shot for 9:16 vertical video."
)

# Curated wear colors
DEFAULT_COLORS = [
    "matte black",
    "electric blue",
    "forest green",
    "neon pink",
    "coral",
    "lavender",
    "olive green",
    "burgundy",
    "slate gray",
    "teal"
]

# Curated background environments
DEFAULT_ENVIRONMENTS = [
    "cinematic studio lighting with soft shadows",
    "warm sunset beach background with soft sea breeze",
    "minimalist sunlit loft with large windows and hardwood floors",
    "modern high-end gym with soft ambient neon-accented lighting",
    "peaceful outdoor zen garden with lush greenery and dappled sunlight",
    "clean white cyc wall studio with bright professional softbox lighting"
]


def generate_prompt(stretch_id, color=None, environment=None):
    """
    Generate a full text prompt for AI video generation based on stretch ID.
    
    Args:
        stretch_id (str): The ID of the stretch from the stretch library.
        color (str, optional): Color of the athleisure wear. Random if None.
        environment (str, optional): Setting/lighting of the clip. Random if None.
        
    Returns:
        dict: A dictionary containing the generated prompt and metadata.
    """
    stretch = get_stretch_by_id(stretch_id)
    if not stretch:
        # Fallback if stretch not found
        stretch_name = stretch_id.replace("_", " ").title()
        stretch_desc = ""
    else:
        stretch_name = stretch["name"]
        stretch_desc = stretch["description"]

    selected_color = color if color else random.choice(DEFAULT_COLORS)
    selected_env = environment if environment else random.choice(DEFAULT_ENVIRONMENTS)

    prompt_text = BASE_TEMPLATE.format(
        color=selected_color,
        stretch_name=stretch_name,
        environment=selected_env
    )

    return {
        "prompt": prompt_text,
        "stretch_id": stretch_id,
        "stretch_name": stretch_name,
        "stretch_description": stretch_desc,
        "color": selected_color,
        "environment": selected_env
    }


def generate_random_prompt():
    """Pick a random stretch from the library and generate a prompt."""
    random_stretch = random.choice(STRETCHES)
    return generate_prompt(random_stretch["id"])


def generate_all_variants(stretch_id):
    """Generate prompt variants across all standard environments for a stretch."""
    variants = []
    color = random.choice(DEFAULT_COLORS)
    for env in DEFAULT_ENVIRONMENTS:
        variants.append(generate_prompt(stretch_id, color=color, environment=env))
    return variants


if __name__ == "__main__":
    print("Testing prompt template engine:")
    sample = generate_random_prompt()
    print(f"\nGenerated Random Prompt:\n{sample['prompt']}")
    print(f"Stretch ID: {sample['stretch_id']}, Color: {sample['color']}, Environment: {sample['environment']}")
