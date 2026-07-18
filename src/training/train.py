import tensorflow as tf
from tensorflow.keras.callbacks import (
    ModelCheckpoint, EarlyStopping, 
    ReduceLROnPlateau, TensorBoard
)
import os
import json
from datetime import datetime
from src.training.model import FaceAnalysisModel
from src.training.data_loader import CelebADataLoader

# ─── Config ───────────────────────────────────────────
IMAGE_DIR  = r"data\raw\img_align_celeba\img_align_celeba"
ATTR_FILE  = r"data\raw\list_attr_celeba.csv"

BATCH_SIZE    = 32
EPOCHS_FROZEN = 5   # train only custom head
EPOCHS_FINETUNE = 5 # unfreeze top layers and fine-tune
LIMIT         = 2000 # start with 2k images (increase later)
LR_FROZEN     = 1e-3
LR_FINETUNE   = 1e-5

CHECKPOINT_DIR = "models/checkpoints"
SAVED_DIR      = "models/saved"
LOG_DIR        = "logs"
os.makedirs(CHECKPOINT_DIR, exist_ok=True)
os.makedirs(SAVED_DIR, exist_ok=True)
os.makedirs(LOG_DIR, exist_ok=True)

# ─── Data ─────────────────────────────────────────────
print("Loading data...")
train_loader = CelebADataLoader(
    IMAGE_DIR, ATTR_FILE,
    batch_size=BATCH_SIZE, mode='train', limit=LIMIT
)
val_loader = CelebADataLoader(
    IMAGE_DIR, ATTR_FILE,
    batch_size=BATCH_SIZE, mode='val', limit=LIMIT
)

# ─── Model ────────────────────────────────────────────
print("\nBuilding model...")
face_model = FaceAnalysisModel(input_shape=(224, 224, 3), num_attributes=40)
face_model.compile_model(learning_rate=LR_FROZEN)

# ─── Callbacks ────────────────────────────────────────
def get_callbacks(stage='frozen'):
    return [
        ModelCheckpoint(
            filepath=os.path.join(CHECKPOINT_DIR, f'best_{stage}.keras'),
            monitor='val_loss',
            save_best_only=True,
            verbose=1
        ),
        EarlyStopping(
            monitor='val_loss',
            patience=5,
            restore_best_weights=True,
            verbose=1
        ),
        ReduceLROnPlateau(
            monitor='val_loss',
            factor=0.5,
            patience=3,
            min_lr=1e-7,
            verbose=1
        ),
        TensorBoard(
            log_dir=os.path.join(LOG_DIR, datetime.now().strftime("%Y%m%d-%H%M%S")),
            histogram_freq=1
        )
    ]

# ─── Stage 1: Train frozen base ───────────────────────
print("\n" + "="*50)
print("STAGE 1: Training custom head (base frozen)")
print("="*50)

history_frozen = face_model.model.fit(
    train_loader,
    validation_data=val_loader,
    epochs=EPOCHS_FROZEN,
    callbacks=get_callbacks('frozen'),
    verbose=1
)

# Save stage 1 history
with open(os.path.join(LOG_DIR, 'history_frozen.json'), 'w') as f:
    json.dump({k: [float(v) for v in vals] 
               for k, vals in history_frozen.history.items()}, f)

print("\n✅ Stage 1 complete!")

# ─── Stage 2: Fine-tune top layers ────────────────────
print("\n" + "="*50)
print("STAGE 2: Fine-tuning top VGG16 layers")
print("="*50)

face_model.unfreeze_top_layers(num_layers=4)
face_model.compile_model(learning_rate=LR_FINETUNE)

history_finetune = face_model.model.fit(
    train_loader,
    validation_data=val_loader,
    epochs=EPOCHS_FINETUNE,
    callbacks=get_callbacks('finetune'),
    verbose=1
)

# Save stage 2 history
with open(os.path.join(LOG_DIR, 'history_finetune.json'), 'w') as f:
    json.dump({k: [float(v) for v in vals] 
               for k, vals in history_finetune.history.items()}, f)

# ─── Save final model ─────────────────────────────────
print("\nSaving final model...")
face_model.save(os.path.join(SAVED_DIR, 'facecheck_model.keras'))
print("\n✅ Training complete! Model saved.")