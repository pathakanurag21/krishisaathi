import torch
import torch.nn as nn
import torch.optim as optim
from torchvision import datasets, models, transforms
from torch.utils.data import DataLoader, WeightedRandomSampler
import numpy as np
import os
import copy

def main():
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Using training device: {device}")

    # Advanced Data Augmentation for High Visual Precision
    data_transforms = {
        'Train': transforms.Compose([
            transforms.Resize((256, 256)),
            transforms.RandomResizedCrop(224, scale=(0.8, 1.0)),
            transforms.RandomHorizontalFlip(),
            transforms.RandomVerticalFlip(),
            transforms.RandomRotation(25),
            transforms.ColorJitter(brightness=0.2, contrast=0.2, saturation=0.2),
            transforms.ToTensor(),
            transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
        ]),
        'Validation': transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
        ]),
    }

    data_dir = 'dataset'
    train_dir = os.path.join(data_dir, 'Train')
    val_dir = os.path.join(data_dir, 'Validation')

    if not os.path.exists(train_dir) or not os.path.exists(val_dir):
        print(f"❌ Error: Ensure '{train_dir}' and '{val_dir}' folders exist!")
        return

    image_datasets = {
        'Train': datasets.ImageFolder(train_dir, data_transforms['Train']),
        'Validation': datasets.ImageFolder(val_dir, data_transforms['Validation'])
    }

    # Balance Batch Sampling using WeightedRandomSampler
    class_counts = [0] * len(image_datasets['Train'].classes)
    for _, label in image_datasets['Train'].samples:
        class_counts[label] += 1

    class_weights = 1.0 / np.array(class_counts, dtype=np.float32)
    sample_weights = [class_weights[label] for _, label in image_datasets['Train'].samples]
    sampler = WeightedRandomSampler(weights=sample_weights, num_samples=len(sample_weights), replacement=True)

    # Use num_workers=0 or 2 safely for Windows environment
    num_workers = 2 if os.name != 'nt' else 0

    dataloaders = {
        'Train': DataLoader(image_datasets['Train'], batch_size=32, sampler=sampler, num_workers=num_workers),
        'Validation': DataLoader(image_datasets['Validation'], batch_size=32, shuffle=False, num_workers=num_workers)
    }

    class_names = image_datasets['Train'].classes
    num_classes = len(class_names)
    print(f"\nTotal Detected Classes ({num_classes}):\n{class_names}\n")

    # ResNet-50 Architecture Fine-Tuning
    model = models.resnet50(weights=models.ResNet50_Weights.DEFAULT)
    
    # Unfreeze feature extraction backbone layers for better feature representation
    for param in model.parameters():
        param.requires_grad = True

    num_ftrs = model.fc.in_features
    model.fc = nn.Sequential(
        nn.Dropout(0.4),
        nn.Linear(num_ftrs, num_classes)
    )
    model = model.to(device)

    # Standard CrossEntropyLoss (since WeightedRandomSampler already balances class frequencies)
    criterion = nn.CrossEntropyLoss()
    optimizer = optim.AdamW(model.parameters(), lr=1e-4, weight_decay=1e-4)
    scheduler = optim.lr_scheduler.ReduceLROnPlateau(optimizer, mode='min', patience=2, factor=0.5)

    epochs = 8
    best_model_wts = copy.deepcopy(model.state_dict())
    best_acc = 0.0

    print("🚀 Starting ResNet-50 Fine-Tuning for High Diagnostic Accuracy...")

    for epoch in range(epochs):
        print(f"\n--- Epoch {epoch+1}/{epochs} ---")

        for phase in ['Train', 'Validation']:
            if phase == 'Train':
                model.train()
            else:
                model.eval()

            running_loss = 0.0
            running_corrects = 0

            for inputs, labels in dataloaders[phase]:
                inputs, labels = inputs.to(device), labels.to(device)
                optimizer.zero_grad()

                with torch.set_grad_enabled(phase == 'Train'):
                    outputs = model(inputs)
                    _, preds = torch.max(outputs, 1)
                    loss = criterion(outputs, labels)

                    if phase == 'Train':
                        loss.backward()
                        optimizer.step()

                running_loss += loss.item() * inputs.size(0)
                running_corrects += torch.sum(preds == labels.data)

            epoch_loss = running_loss / len(image_datasets[phase].samples)
            epoch_acc = (running_corrects.double() / len(image_datasets[phase].samples)).item()

            if phase == 'Validation':
                scheduler.step(epoch_loss)
                if epoch_acc > best_acc:
                    best_acc = epoch_acc
                    best_model_wts = copy.deepcopy(model.state_dict())

            print(f"{phase} Loss: {epoch_loss:.4f} Acc: {epoch_acc * 100:.2f}%")

    # Load and Save Best Performing Model Weights
    model.load_state_dict(best_model_wts)
    torch.save(model.state_dict(), 'crop_disease_model.pth')

    # Save Class Order Exactly Matching Model Weights
    with open('class_names.txt', 'w') as f:
        for cls in class_names:
            f.write(f"{cls}\n")

    print(f"\n🎉 ResNet-50 Model successfully trained and saved! Best Validation Accuracy: {best_acc * 100:.2f}%")

if __name__ == '__main__':
    main()