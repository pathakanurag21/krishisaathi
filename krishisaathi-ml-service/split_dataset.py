import os
import shutil
import random

train_dir = 'dataset/Train'
val_dir = 'dataset/Validation'

if not os.path.exists(val_dir):
    os.makedirs(val_dir)

categories = [f for f in os.listdir(train_dir) if os.path.isdir(os.path.join(train_dir, f))]

print("Dividing dataset into Train (80%) and Validation (20%)...")

for cat in categories:
    cat_train_path = os.path.join(train_dir, cat)
    cat_val_path = os.path.join(val_dir, cat)
    
    os.makedirs(cat_val_path, exist_ok=True)
    
    images = os.listdir(cat_train_path)
    random.shuffle(images)
    
    # Take 20% images for Validation
    num_val = int(len(images) * 0.2)
    val_images = images[:num_val]
    
    for img in val_images:
        src = os.path.join(cat_train_path, img)
        dst = os.path.join(cat_val_path, img)
        shutil.move(src, dst)

print("✅ Split complete! 80% images in Train, 20% images in Validation.")