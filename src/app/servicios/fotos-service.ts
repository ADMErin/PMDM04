import { Injectable } from '@angular/core';
import { Camera, CameraResultType, CameraSource, Photo } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Platform } from '@ionic/angular';


@Injectable({
  providedIn: 'root',
})
export class FotosService {

  public fotoCapturada: any;
  public mensaje: string | any;
  public archivoGuardado: any;

  constructor(private platform: Platform) {}

  // Use the device camera to take a photo:
  public async addNewToGallery() {
    this.archivoGuardado = null;
    this.mensaje = '';
    // Take a photo
    const image = await Camera.getPhoto({
      resultType: CameraResultType.Uri, // file-based data; provides best performance
      source: CameraSource.Camera, // automatically take a new photo with the camera
      quality: 100, // highest quality (0 to 100)
      saveToGallery: true
    });
    this.fotoCapturada = image;
  }

  // Save picture to file on device
  public async savePicture(photo: Photo) {
    // Convert photo to base64 format, required by Filesystem API to save
    const base64Data = await this.readAsBase64(photo);

    // Write the file to the data directory
    const fileName = new Date().getTime() + '.jpeg';
    const savedFile = await Filesystem.writeFile({
      path: fileName,
      data: base64Data,
      directory: Directory.Data,
    });
    

    if (this.platform.is('hybrid')) {
      // Display the new image by rewriting the 'file://' path to HTTP
      // Details: https://ionicframework.com/docs/building/webview#file-protocol
      this.archivoGuardado = {
        filepath: savedFile.uri,
        webviewPath: Capacitor.convertFileSrc(savedFile.uri),
      };
    } else {
      // Use webPath to display the new image instead of base64 since it's
      // already loaded into memory
      this.archivoGuardado ={
        filepath: fileName,
        webviewPath: photo.webPath,
      };
    }
    this.mensaje = "Foto guardada: ";
    return this.archivoGuardado;
  }

  // Read camera photo into base64 format based on the platform the app is running on
  private async readAsBase64(foto: Photo) {
    const response = await fetch(foto.webPath!);
    const blob = await response.blob();
    const base64 = await this.convertBlobToBase64(blob) as string;
    return base64;
  }

  convertBlobToBase64 = (blob: Blob) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        resolve(reader.result);
      };
      reader.readAsDataURL(blob);
    });
}

export interface UserPhoto {
  filepath: string;
  webviewPath: string;
}