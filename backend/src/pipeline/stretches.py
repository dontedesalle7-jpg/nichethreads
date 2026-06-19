# -*- coding: utf-8 -*-

"""
Stretch Library
Contains a curated collection of 30+ stretches, yoga poses, warmups, and cool-downs
with metadata including name, description, hold duration, and category.
"""

STRETCHES = [
    {
        "id": "neck_stretch",
        "name": "Neck Stretch",
        "description": "Gently tilt your head toward one shoulder, then the other, feeling the stretch along the side of your neck.",
        "duration": 15,
        "category": "warmup"
    },
    {
        "id": "shoulder_rolls",
        "name": "Shoulder Rolls",
        "description": "Roll your shoulders slowly forward in circular motions, then backward to release upper body tension.",
        "duration": 15,
        "category": "warmup"
    },
    {
        "id": "chest_opener",
        "name": "Chest Opener",
        "description": "Clasp your hands behind your back, straighten your arms, and gently lift your chest upwards.",
        "duration": 20,
        "category": "warmup"
    },
    {
        "id": "arm_cross_stretch",
        "name": "Arm Cross Stretch",
        "description": "Pull one arm horizontally across your chest using your opposite hand, stretching the outer shoulder.",
        "duration": 15,
        "category": "warmup"
    },
    {
        "id": "triceps_stretch",
        "name": "Triceps Stretch",
        "description": "Raise one arm overhead, bend at the elbow to reach down your back, and gently press the elbow with your other hand.",
        "duration": 20,
        "category": "warmup"
    },
    {
        "id": "torso_twist",
        "name": "Torso Twist",
        "description": "Stand with feet shoulder-width apart and gently twist your torso from side to side, letting your arms swing freely.",
        "duration": 15,
        "category": "warmup"
    },
    {
        "id": "hip_rotations",
        "name": "Hip Rotations",
        "description": "Place hands on your hips and roll your hips in wide circles to warm up the pelvis and lower back.",
        "duration": 20,
        "category": "warmup"
    },
    {
        "id": "standing_quad_stretch",
        "name": "Standing Quad Stretch",
        "description": "Stand on one leg, bend your other knee, and pull your foot toward your glutes, keeping knees aligned.",
        "duration": 30,
        "category": "flexibility"
    },
    {
        "id": "hamstring_stretch",
        "name": "Hamstring Stretch",
        "description": "Extend one leg forward with heel on the ground, hinge forward from your hips, and hold the stretch in the back of your leg.",
        "duration": 30,
        "category": "flexibility"
    },
    {
        "id": "standing_forward_fold",
        "name": "Standing Forward Fold",
        "description": "Hinge forward from the hips with a slight bend in the knees, letting your head and arms hang heavy.",
        "duration": 30,
        "category": "flexibility"
    },
    {
        "id": "calf_stretch",
        "name": "Calf Stretch",
        "description": "Step one foot back, keep the heel flat on the floor, and bend the front knee to stretch the back calf muscle.",
        "duration": 20,
        "category": "warmup"
    },
    {
        "id": "butterfly_stretch",
        "name": "Butterfly Stretch",
        "description": "Sit on the floor, bring the soles of your feet together, hold your feet, and gently press your knees down.",
        "duration": 30,
        "category": "flexibility"
    },
    {
        "id": "seated_forward_fold",
        "name": "Seated Forward Fold",
        "description": "Sit with legs extended straight out, reach your hands forward toward your toes while keeping your spine long.",
        "duration": 30,
        "category": "flexibility"
    },
    {
        "id": "pigeon_pose",
        "name": "Pigeon Pose",
        "description": "Bring one knee forward and place it behind your wrist, extend the other leg straight back, and lower your hips.",
        "duration": 45,
        "category": "yoga"
    },
    {
        "id": "cobra_stretch",
        "name": "Cobra Stretch",
        "description": "Lie face down, place hands under shoulders, and gently push your chest off the floor, keeping your hips grounded.",
        "duration": 20,
        "category": "flexibility"
    },
    {
        "id": "cat_cow_stretch",
        "name": "Cat-Cow Stretch",
        "description": "Flow between arching your back upwards (cat) and dipping your belly towards the floor (cow) on all fours.",
        "duration": 30,
        "category": "yoga"
    },
    {
        "id": "childs_pose",
        "name": "Child's Pose",
        "description": "Kneel on the floor, sit back on your heels, and fold forward, extending your arms on the floor in front of you.",
        "duration": 45,
        "category": "cool-down"
    },
    {
        "id": "downward_dog",
        "name": "Downward-Facing Dog",
        "description": "From all fours, lift your hips up and back to form an inverted V-shape, pressing your heels down.",
        "duration": 30,
        "category": "yoga"
    },
    {
        "id": "warrior_i",
        "name": "Warrior I Pose",
        "description": "Step one foot back, turn the heel down, bend the front knee, and raise your arms straight overhead.",
        "duration": 30,
        "category": "yoga"
    },
    {
        "id": "warrior_ii",
        "name": "Warrior II Pose",
        "description": "Step one foot back, open hips and chest to the side, extend arms horizontally, and gaze over your front hand.",
        "duration": 30,
        "category": "yoga"
    },
    {
        "id": "triangle_pose",
        "name": "Triangle Pose",
        "description": "Extend legs wide, reach forward with front arm, and hinge down to touch your shin while raising your other arm high.",
        "duration": 30,
        "category": "yoga"
    },
    {
        "id": "low_lunge",
        "name": "Low Lunge",
        "description": "Step one foot forward, lower your back knee to the floor, and sink your hips forward to stretch the hip flexor.",
        "duration": 30,
        "category": "flexibility"
    },
    {
        "id": "sphinx_pose",
        "name": "Sphinx Pose",
        "description": "Lie on your belly, place forearms on the floor parallel to each other, and gently lift your chest.",
        "duration": 30,
        "category": "yoga"
    },
    {
        "id": "bridge_pose",
        "name": "Bridge Pose",
        "description": "Lie on your back with knees bent, feet flat on the floor, and lift your hips high, engaging your glutes and hamstrings.",
        "duration": 20,
        "category": "yoga"
    },
    {
        "id": "happy_baby_pose",
        "name": "Happy Baby Pose",
        "description": "Lie on your back, hold the outer edges of your feet, and gently pull your knees down toward your armpits.",
        "duration": 30,
        "category": "cool-down"
    },
    {
        "id": "reclining_spinal_twist",
        "name": "Reclining Spinal Twist",
        "description": "Lie on your back, hug one knee to your chest, and gently lower it across your body to the opposite side.",
        "duration": 30,
        "category": "cool-down"
    },
    {
        "id": "seated_spinal_twist",
        "name": "Seated Spinal Twist",
        "description": "Sit with one leg bent over the other, twist your torso toward the bent knee, and place your opposite elbow outside the knee.",
        "duration": 30,
        "category": "flexibility"
    },
    {
        "id": "figure_four_stretch",
        "name": "Figure-Four Stretch",
        "description": "Lie on your back, cross one ankle over the opposite knee, and pull the thigh toward your chest to stretch the outer hip.",
        "duration": 30,
        "category": "cool-down"
    },
    {
        "id": "corpse_pose",
        "name": "Corpse Pose (Savasana)",
        "description": "Lie completely flat on your back, arms and legs relaxed, breathing deeply to calm the nervous system.",
        "duration": 60,
        "category": "cool-down"
    },
    {
        "id": "wrist_flexor_stretch",
        "name": "Wrist Flexor Stretch",
        "description": "Extend one arm forward with palm facing out and fingers pointing down. Gently pull your fingers back.",
        "duration": 15,
        "category": "warmup"
    },
    {
        "id": "ankle_rolls",
        "name": "Ankle Rolls",
        "description": "Lift one foot off the ground and roll your ankle in clockwise and counter-clockwise circles.",
        "duration": 15,
        "category": "warmup"
    }
]


def get_stretches_by_category(category):
    """Filter stretches by category."""
    return [s for s in STRETCHES if s["category"].lower() == category.lower()]


def get_stretch_by_id(stretch_id):
    """Retrieve a single stretch by its ID."""
    for s in STRETCHES:
        if s["id"] == stretch_id:
            return s
    return None


if __name__ == "__main__":
    print(f"Loaded {len(STRETCHES)} stretches from library.")
    for cat in ["warmup", "cool-down", "yoga", "flexibility"]:
        print(f"- {cat.capitalize()}: {len(get_stretches_by_category(cat))} stretches")
