import React from "react";
import images from "../data/images";
import "./Galeria.css"; // Para estilos opcionales

const Galeria = () => {
    return (
        <div className="galeria-container">
            {images.map((url, index) => (
                <div className="imagen" key={index}>
                    <img src={url} alt={`Imagen ${index + 1}`} />
                </div>
            ))}
        </div>
    );
};

export default Galeria;
