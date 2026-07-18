import numpy as np
import pandas as pd
import tensorflow as tf
from tensorflow.keras.utils import Sequence
import cv2
import os
from sklearn.model_selection import train_test_split

class CelebADataLoader(Sequence):
    def __init__(self, image_dir, attr_file, batch_size=32, 
                 target_size=(224, 224), mode='train', limit=None):
        
        self.image_dir = image_dir
        self.target_size = target_size
        self.batch_size = batch_size
        self.mode = mode

        # Load attributes
        print("Loading attributes...")
        self.attrs_df = pd.read_csv(attr_file)
        
        # Replace -1 with 0 (CelebA uses -1/1, we need 0/1)
        attr_columns = self.attrs_df.columns[1:]
        self.attrs_df[attr_columns] = self.attrs_df[attr_columns].replace(-1, 0)

        # Limit dataset if needed
        if limit:
            self.attrs_df = self.attrs_df.head(limit)

        # Split train/val/test
        train_df, test_df = train_test_split(self.attrs_df, test_size=0.2, random_state=42)
        train_df, val_df = train_test_split(train_df, test_size=0.1, random_state=42)

        if mode == 'train':
            self.df = train_df.reset_index(drop=True)
        elif mode == 'val':
            self.df = val_df.reset_index(drop=True)
        else:
            self.df = test_df.reset_index(drop=True)

        # Key attributes we care about
        self.key_attrs = [
            'Attractive', 'Young', 'Smiling', 'High_Cheekbones',
            'Strong_Jawline' if 'Strong_Jawline' in self.attrs_df.columns else 'Pointy_Nose',
            'No_Beard', 'Pale_Skin', 'Wavy_Hair', 'Straight_Hair',
            'Big_Eyes', 'Big_Lips', 'Oval_Face'
        ]
        # Filter only columns that exist
        self.key_attrs = [a for a in self.key_attrs if a in self.attrs_df.columns]

        print(f"Mode: {mode} | Samples: {len(self.df)}")

    def __len__(self):
        return int(np.ceil(len(self.df) / self.batch_size))

    def __getitem__(self, idx):
        batch_df = self.df.iloc[idx * self.batch_size:(idx + 1) * self.batch_size]
        
        images = []
        attractiveness = []
        attributes = []
        ages = []

        for _, row in batch_df.iterrows():
            # Load image
            img_path = os.path.join(self.image_dir, row['image_id'])
            img = cv2.imread(img_path)
            
            if img is None:
                continue
                
            img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
            img = cv2.resize(img, self.target_size)
            
            # Augmentation for training
            if self.mode == 'train':
                img = self._augment(img)
            
            # Normalize to 0-1
            img = img.astype(np.float32) / 255.0

            # Get labels
            attr_cols = self.attrs_df.columns[1:].tolist()
            attr_values = row[attr_cols].values.astype(np.float32)
            attract_score = float(row['Attractive']) if 'Attractive' in row else 0.5
            age_score = float(row['Young']) if 'Young' in row else 0.5

            images.append(img)
            attractiveness.append(attract_score)
            attributes.append(attr_values)
            ages.append(age_score)

        return (
            np.array(images),
            {
                'attractiveness': np.array(attractiveness),
                'attributes': np.array(attributes),
                'age': np.array(ages)
            }
        )

    def _augment(self, img):
        # Random horizontal flip
        if np.random.rand() > 0.5:
            img = cv2.flip(img, 1)
        
        # Random brightness
        factor = np.random.uniform(0.8, 1.2)
        img = np.clip(img * factor, 0, 255).astype(np.uint8)
        
        # Random rotation (-15 to 15 degrees)
        angle = np.random.uniform(-15, 15)
        h, w = img.shape[:2]
        M = cv2.getRotationMatrix2D((w/2, h/2), angle, 1.0)
        img = cv2.warpAffine(img, M, (w, h))
        
        return img  