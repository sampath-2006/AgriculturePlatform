"""Raw image
     ↓
Resize (224×224)
     ↓
Normalize (pixel scaling)
     ↓
Data augmentation
     ↓
Label encoding
     ↓
Batch generation
     ↓
Model training

# Preprocessing pipeline or steps for plant disease detection
    """
    
import os
import cv2
from tensorflow.keras.preprocessing.image import ImageDataGenerator

dataset_path = r"D:\ml\CropRecomendationSystem\PlantDiseaseDetection\Data\PlantVillage"

#image 
image_size = 224
batch_size = 32

def preprocess_image(dataset_path):
    
    #get the raw images first
    #count = 0
    #for folder in os.listdir(dataset_path):
        #count+=1
        #print(folder,len(os.listdir(os.path.join(dataset_path,folder))))
    
    #print(count)
    
    #remove the curropted images
    

    

    for folder in os.listdir(dataset_path):

        folder_path = os.path.join(dataset_path, folder)

        if os.path.isdir(folder_path):

            for img in os.listdir(folder_path):

                img_path = os.path.join(folder_path, img)

                # check if it is a file
                if not os.path.isfile(img_path):
                    continue

                # allow only image formats
                if not img.lower().endswith((".jpg", ".jpeg", ".png")):
                    continue

                image = cv2.imread(img_path)

                if image is None:
                
                    os.remove(img_path)
            
    #Data Augmentation
    train_datagen = ImageDataGenerator(rescale=1./255,
                                       rotation_range=25,
                                       width_shift_range=0.2,
                                       height_shift_range=0.2,
                                       shear_range=0.2,
                                       horizontal_flip=True,
                                       validation_split=0.2
                                       )
    
    #training data loader
    train_data = train_datagen.flow_from_directory(dataset_path,
                                                   target_size=(image_size,image_size),
                                                   batch_size=batch_size,
                                                   class_mode='categorical',
                                                   subset='training'
                                                   )
    
    #validation data loader
    val_data = train_datagen.flow_from_directory(dataset_path,
                                                   target_size=(image_size,image_size),
                                                   batch_size=batch_size,
                                                   class_mode='categorical',
                                                   subset='validation'
                                                   )
    print(f"Number of training samples: {len(train_data)}")
    print(f"Number of validation samples: {len(val_data)}")
    print(f"Class indices: {train_data.num_classes}")
    
    print("Preprocessing completed.")
    
    return train_data,val_data
    


    
    