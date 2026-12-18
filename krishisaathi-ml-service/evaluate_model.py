import torch
import torch.nn as nn
from torchvision import datasets, models, transforms
from torch.utils.data import DataLoader
from sklearn.metrics import classification_report
import numpy as np
import os

def evaluate():
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Testing model on device: {device}")

    # 1. Read Class Names
    class_names = []
    if os.path.exists('class_names.txt'):
        with open('class_names.txt', 'r') as f:
            class_names = [line.strip() for line in f.readlines()]
    
    if not class_names:
        print("❌ Error: class_names.txt missing or empty!")
        return

    num_classes = len(class_names)

    # 2. Validation Transformations
    data_transforms = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
    ])

    test_dir = 'dataset/Validation'
    if not os.path.exists(test_dir):
        print(f"Error: Path '{test_dir}' not found.")
        return

    test_dataset = datasets.ImageFolder(test_dir, transform=data_transforms)
    
    # Align dataset classes with trained class_names.txt
    class_to_idx = {cls_name: i for i, cls_name in enumerate(class_names)}
    
    valid_samples = []
    for path, target_idx in test_dataset.samples:
        folder_name = test_dataset.classes[target_idx]
        if folder_name in class_to_idx:
            valid_samples.append((path, class_to_idx[folder_name]))
    
    test_dataset.samples = valid_samples
    test_loader = DataLoader(test_dataset, batch_size=32, shuffle=False, num_workers=0)

    print(f"Evaluating across {len(test_dataset)} images aligned with {num_classes} model classes...\n")

    # 3. Load ResNet-50 Model
    checkpoint_path = 'crop_disease_model.pth'
    if not os.path.exists(checkpoint_path):
        print("❌ Error: crop_disease_model.pth file not found!")
        return

    state_dict = torch.load(checkpoint_path, map_location=device)

    model = models.resnet50()
    num_ftrs = model.fc.in_features
    model.fc = nn.Sequential(
        nn.Dropout(0.4),
        nn.Linear(num_ftrs, num_classes)
    )

    try:
        model.load_state_dict(state_dict)
        print("✅ ResNet-50 PyTorch model loaded successfully!\n")
    except Exception as err:
        print(f"⚠️ Direct load notice: {err}")
        # Soft fallback if fc weights were named slightly differently
        model.load_state_dict(state_dict, strict=False)

    model = model.to(device)
    model.eval()

    all_preds = []
    all_labels = []

    # 4. Batch Inference
    with torch.no_grad():
        for inputs, labels in test_loader:
            inputs = inputs.to(device)
            outputs = model(inputs)
            _, preds = torch.max(outputs, 1)

            all_preds.extend(preds.cpu().numpy())
            all_labels.extend(labels.numpy())

    all_preds = np.array(all_preds)
    all_labels = np.array(all_labels)

    # 5. Output Accuracy Report
    overall_accuracy = np.mean(all_preds == all_labels) * 100
    print("=" * 60)
    print(f"📊 RESNET-50 MODEL TEST ACCURACY: {overall_accuracy:.2f}%")
    print("=" * 60 + "\n")

    present_classes = np.unique(all_labels)
    target_names = [class_names[i] for i in present_classes]

    print("📋 CLASS-WISE CLASSIFICATION REPORT:\n")
    print(classification_report(all_labels, all_preds, labels=present_classes, target_names=target_names, digits=3))

if __name__ == '__main__':
    evaluate()