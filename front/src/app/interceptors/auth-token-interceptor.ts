import { HttpInterceptorFn } from '@angular/common/http';


export interface refreshTokenResponse {
  accessToken: string;
}


export const authTokenInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('accessToken');
  let requestToSend = req;
  if(token){
    const headers = req.headers.set('Authorization', 'Bearer ' + token);
    requestToSend = req.clone({
      headers: headers
    });
  }

  return next(requestToSend);
};
