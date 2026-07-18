import tensorflow as tf
from tensorflow.keras.models import Model
from tensorflow.keras.layers import (
    Dense, Dropout, GlobalAveragePooling2D, 
    Input, BatchNormalization
)
from tensorflow.keras.applications import VGG16
from tensorflow.keras.optimizers import Adam
import numpy as np

class FaceAnalysisModel:
    def __init__(self, input_shape=(224, 224, 3), num_attributes=40):
        self.input_shape = input_shape
        self.num_attributes = num_attributes
        self.model = self._build_model()

    def _build_model(self):
        # Load VGG16 pretrained on ImageNet (no top layer)
        base_model = VGG16(
            weights='imagenet',
            include_top=False,
            input_shape=self.input_shape
        )

        # Freeze base model layers first
        for layer in base_model.layers:
            layer.trainable = False

        # Add our custom head
        x = base_model.output
        x = GlobalAveragePooling2D()(x)
        x = BatchNormalization()(x)
        x = Dense(512, activation='relu')(x)
        x = Dropout(0.4)(x)
        x = Dense(256, activation='relu')(x)
        x = Dropout(0.3)(x)

        # Output heads
        # 1. Attractiveness score (0-1)
        attractiveness = Dense(1, activation='sigmoid', name='attractiveness')(x)

        # 2. Multi-attribute output (40 CelebA attributes)
        attributes = Dense(self.num_attributes, activation='sigmoid', name='attributes')(x)

        # 3. Age estimation
        age = Dense(1, activation='sigmoid', name='age')(x)

        model = Model(
            inputs=base_model.input,
            outputs=[attractiveness, attributes, age]
        )

        return model

    def unfreeze_top_layers(self, num_layers=4):
        """Unfreeze top layers of VGG16 for fine-tuning"""
        for layer in self.model.layers[-num_layers:]:
            layer.trainable = True
        print(f"Unfrozen top {num_layers} layers for fine-tuning")

    def compile_model(self, learning_rate=1e-4):
        self.model.compile(
            optimizer=Adam(learning_rate=learning_rate),
            loss={
                'attractiveness': 'binary_crossentropy',
                'attributes': 'binary_crossentropy',
                'age': 'mse'
            },
            metrics={
                'attractiveness': 'accuracy',
                'attributes': 'accuracy',
                'age': 'mae'
            }
        )
        print("Model compiled successfully!")

    def summary(self):
        self.model.summary()

    def save(self, path):
        self.model.save(path)
        print(f"Model saved to {path}")

    def load(self, path):
        self.model = tf.keras.models.load_model(path)
        print(f"Model loaded from {path}")