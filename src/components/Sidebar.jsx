import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../context/AuthContext';

export default function Sidebar(){
     const navigate = useNavigate();
     const { iniciadaSesion } = useAuthContext();
    return(
        <div className="sidebar">
            <div className="sidebar-btn">
                <span onClick={() => navigate('/management')}>Gestión de Etiquetas</span>
            </div>
            <div className="sidebar-btn">
                <span onClick={() => navigate('/generator')}>Nueva Etiqueta</span>
            </div>
            
            {iniciadaSesion && (
                <>
                    <div className="sidebar-btn">
                        <span onClick={() => navigate('/perfil')}>
                            Perfil
                        </span>
                    </div>

                    <div className="sidebar-btn">
                        <span onClick={() => navigate('/config')}>
                            Configuración
                        </span>
                    </div>
                </>
            )}
            
        </div>
    );
}