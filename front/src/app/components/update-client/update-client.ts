import {Component, inject} from '@angular/core';
import {Router} from '@angular/router';

@Component({
  selector: 'app-update-client',
  imports: [],
  templateUrl: './update-client.html',
  styleUrls: ['./update-client.css'],
  standalone: true
})
export class UpdateClient {


  router = inject(Router);


  updateClient(){

  }
}
