import { FotosService, UserPhoto } from 'src/app/servicios/fotos-service';
import { Component } from '@angular/core';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';


@Component({
  selector: 'app-voz',
  templateUrl: './voz.page.html',
  styleUrls: ['./voz.page.scss'],
  standalone: false,
})
export class VozPage {

  recording = false;
  photo: string | null | undefined = null;

  constructor(public photoService: FotosService) {
  }

  async ngOnInit() {
  }

  async startRecognition() {
    const perm = await SpeechRecognition.requestPermissions();

    const { available } = await SpeechRecognition.available();

    if (available) {
      this.recording = true;
      SpeechRecognition.start({
        popup: false,
        partialResults: true,
        language: 'es-ES',
    });

    SpeechRecognition.addListener ('partialResults', (data:any) => {
      console.log('partialResults was fired', data.matches);
      console.log('Posición 0: ', data.matches[0]);

      if (data.matches[0]?.toLowerCase() === 'foto' || data.matches[0]?.toLowerCase() === 'photo') {
        this.photoService.addNewToGallery();
      }
    });
    }
  }
  async stopRecognition() {
    this.recording =false;
    console.log("Deconectado");
    await SpeechRecognition.stop();
  }
}
