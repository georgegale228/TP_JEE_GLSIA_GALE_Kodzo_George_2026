import { Routes } from '@angular/router';
import {OperationComponent} from './pages/operation-component/operation-component';
import {TransactionComponent} from './pages/transation-component/transation-component'; // TODO: rename to transaction-component
import {CompteComponent} from './pages/compte-component/compte-component';
import {LoginComponent} from './pages/login-component/login-component';
import {RegisterComponent} from './pages/register-component/register-component';
import {inLoggedInGuard} from './guards/in-logged-in-guard';
import {adminGuard} from './guards/admin-guard';
import {DepotComponent} from './components/depot-component/depot-component';
import {RetraitComponent} from './components/retrait-component/retrait-component';
import {VirementComponent} from './components/virement-component/virement-component';
import {UpdateClient} from './components/update-client/update-client';
import {AdminComponent} from './pages/admin-component/admin-component';
import {ProfileComponent} from './pages/profile-component/profile-component';

export const routes: Routes = [

  {
    path:"",
    redirectTo:"login",
    pathMatch:"full"
  },
  {
    path:'operations',
    component: OperationComponent,
    canActivate: [inLoggedInGuard]
  },
  {
    path:'operations/:numCompte',
    component: OperationComponent,
    canActivate: [inLoggedInGuard]
  },
  {
    path:'transactions',
    component: TransactionComponent,
    canActivate: [inLoggedInGuard]
  },
  {
    path:'comptes',
    component: CompteComponent,
    canActivate: [inLoggedInGuard]
  },
  {
    path:'login',
    component: LoginComponent
  },
  {
    path:'register',
    component: RegisterComponent
  },  {
    path:'depot/:numCompte',
    component: DepotComponent,
    canActivate: [inLoggedInGuard]
  },  {
    path:'retrait/:numCompte',
    component: RetraitComponent,
    canActivate: [inLoggedInGuard]
  },  {
    path:'virement/:numCompte',
    component: VirementComponent,
    canActivate: [inLoggedInGuard]
  },  {
    path:'profile',
    component: ProfileComponent,
    canActivate: [inLoggedInGuard]
  },  {
    path:'admin',
    component: AdminComponent,
    canActivate: [adminGuard]
  }
  // ,  {
  //   path:'update',
  //   redirectTo:'register',
  //   pathMatch:'full',
  //   // canActivate: [inLoggedInGuard]
  // },
];
