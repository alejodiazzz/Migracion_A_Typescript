import { Request } from 'express';
import { IUsuario } from '../models/Usuario';

export interface AuthRequest extends Request {
  usuario?: IUsuario;
}
