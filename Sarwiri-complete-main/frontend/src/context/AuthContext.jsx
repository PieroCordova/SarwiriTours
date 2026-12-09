import { createContext, useContext, useEffect, useState } from 'react';
import { loginApi, perfilApi, registroApi } from '../services/api';

const AuthContext = createContext(null);

const STORAGE_TOKEN = 'sarwiri_token';
const STORAGE_USER = 'sarwiri_usuario';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_TOKEN) || '');
  const [usuario, setUsuario] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_USER);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [cargandoSesion, setCargandoSesion] = useState(Boolean(localStorage.getItem(STORAGE_TOKEN)));

  useEffect(() => {
    let activo = true;
    async function validarToken() {
      if (!token) {
        if (activo) setCargandoSesion(false);
        return;
      }
      try {
        const res = await perfilApi(token);
        if (activo && res?.usuario) {
          setUsuario(res.usuario);
          localStorage.setItem(STORAGE_USER, JSON.stringify(res.usuario));
        }
      } catch (err) {
        // Solo cerrar sesión si el servidor rechazó explícitamente el token (401)
        if (activo && err.status === 401) {
          setToken('');
          setUsuario(null);
          localStorage.removeItem(STORAGE_TOKEN);
          localStorage.removeItem(STORAGE_USER);
        }
      } finally {
        if (activo) setCargandoSesion(false);
      }
    }
    validarToken();
    return () => {
      activo = false;
    };
  }, [token]);

  const iniciarSesion = async (correo, contrasena) => {
    try {
      const res = await loginApi(correo, contrasena);
      setToken(res.token);
      setUsuario(res.usuario);
      localStorage.setItem(STORAGE_TOKEN, res.token);
      localStorage.setItem(STORAGE_USER, JSON.stringify(res.usuario));
      return res.usuario;
    } catch (err) {
      // Si el backend no responde (error de red) y son credenciales demo, permitir modo local
      if (!err.status) {
        const correoNorm = String(correo).trim().toLowerCase();
        if (correoNorm === 'visitante@correo.cl' && contrasena === 'clave123') {
          const demoUser = { id: 2, nombre: 'Ana Pérez', correo: correoNorm, rol: 'visitante' };
          setToken('modo-local-demo');
          setUsuario(demoUser);
          localStorage.setItem(STORAGE_TOKEN, 'modo-local-demo');
          localStorage.setItem(STORAGE_USER, JSON.stringify(demoUser));
          return demoUser;
        }
        if (correoNorm === 'admin@sarwiri.cl' && contrasena === 'admin123') {
          const adminUser = { id: 1, nombre: 'Administrador Sarwiri', correo: correoNorm, rol: 'admin' };
          setToken('modo-local-admin');
          setUsuario(adminUser);
          localStorage.setItem(STORAGE_TOKEN, 'modo-local-admin');
          localStorage.setItem(STORAGE_USER, JSON.stringify(adminUser));
          return adminUser;
        }
      }
      throw err;
    }
  };

  const registrarUsuario = async (nombre, correo, contrasena) => {
    try {
      await registroApi(nombre, correo, contrasena);
      return await iniciarSesion(correo, contrasena);
    } catch (err) {
      if (!err.status) {
        const localUser = {
          id: Date.now(),
          nombre: nombre.trim(),
          correo: correo.trim().toLowerCase(),
          rol: 'visitante'
        };
        setToken('modo-local-registrado');
        setUsuario(localUser);
        localStorage.setItem(STORAGE_TOKEN, 'modo-local-registrado');
        localStorage.setItem(STORAGE_USER, JSON.stringify(localUser));
        return localUser;
      }
      throw err;
    }
  };

  const cerrarSesion = () => {
    setToken('');
    setUsuario(null);
    localStorage.removeItem(STORAGE_TOKEN);
    localStorage.removeItem(STORAGE_USER);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        usuario,
        estaAutenticado: Boolean(usuario && token),
        cargandoSesion,
        iniciarSesion,
        registrarUsuario,
        cerrarSesion
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
