// ... imports
import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './App.css';

const TOTAL_IMAGES = 202;
const IMAGES_PER_BATCH = 20;
const excludedIds = [76, 86, 97, 105, 138, 148, 150, 205, 207];

const App = () => {
  const [visibleImages, setVisibleImages] = useState([]);
  const [loadedCount, setLoadedCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [lightboxImage, setLightboxImage] = useState(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const observerRef = useRef(null);

  const allImageIds = useMemo(
    () => Array.from({ length: TOTAL_IMAGES }, (_, i) => i + 1).filter(id => !excludedIds.includes(id)),
    []
  );

  const filteredImages = useMemo(
    () => allImageIds.filter(id => id.toString().includes(searchTerm)),
    [allImageIds, searchTerm]
  );

  const loadMoreImages = useCallback(() => {
    const nextBatch = filteredImages.slice(loadedCount, loadedCount + IMAGES_PER_BATCH);
    setVisibleImages(prev => [...prev, ...nextBatch]);
    setLoadedCount(prev => prev + IMAGES_PER_BATCH);
  }, [filteredImages, loadedCount]);

  useEffect(() => {
    setVisibleImages([]);
    setLoadedCount(0);
  }, [filteredImages]);

  useEffect(() => {
    if (visibleImages.length === 0 && filteredImages.length > 0) {
      loadMoreImages();
    }
  }, [visibleImages, filteredImages, loadMoreImages]);

  useEffect(() => {
    if (observerRef.current) observerRef.current.disconnect();

    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !isLoading && loadedCount < filteredImages.length) {
        setIsLoading(true);
        setTimeout(() => {
          loadMoreImages();
          setIsLoading(false);
        }, 700);
      }
    });

    const sentinel = document.querySelector('#scroll-sentinel');
    if (sentinel) observer.observe(sentinel);
    observerRef.current = observer;

    return () => observer.disconnect();
  }, [isLoading, loadMoreImages, loadedCount, filteredImages.length]);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollButton(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearchChange = (e) => setSearchTerm(e.target.value);
  const openLightbox = (id) => setLightboxImage(id);
  const closeLightbox = () => setLightboxImage(null);
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <div className="app">
      <motion.h1 className="title" initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
        Bienvenido a la Galería
      </motion.h1>

      <motion.h2 className="subtitle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.7 }}>
        Disfrutá de las imágenes
      </motion.h2>

      <motion.input
        type="text"
        className="search-input"
        placeholder="Buscar por número de imagen..."
        value={searchTerm}
        onChange={handleSearchChange}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.5 }}
      />

      <div className="gallery">
        {visibleImages.length > 0 ? (
          visibleImages.map((id) => (
            <motion.div
              key={id}
              className="image-card"
              whileHover={{ scale: 1.05 }}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              onClick={() => openLightbox(id)}
              style={{ cursor: 'pointer' }}
              title={`Ver imagen ${id} en grande`}
            >
              <img
                src={`https://picsum.photos/id/${id}/300/200`}
                alt={`Imagen ${id}`}
                loading="lazy"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.replaceWith(Object.assign(document.createElement("div"), {
                    className: "error-msg",
                    innerText: `Imagen ${id} no disponible`,
                  }));
                }}
              />
            </motion.div>
          ))
        ) : (
          <div className="no-results">No se encontró ninguna imagen</div>
        )}
      </div>

      {isLoading && <div className="loading">Cargando más imágenes...</div>}

      <div id="scroll-sentinel" style={{ height: '1px' }}></div>

      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            className="lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLightbox}
          >
            <motion.img
              src={`https://picsum.photos/id/${lightboxImage}/800/600`}
              alt={`Imagen ${lightboxImage}`}
              className="lightbox-image"
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              onClick={(e) => e.stopPropagation()}
            />
            <button className="lightbox-close" onClick={closeLightbox}>×</button>
          </motion.div>
        )}
      </AnimatePresence>

      {showScrollButton && (
        <button className="scroll-to-top" onClick={scrollToTop} aria-label="Volver al inicio">
          ↑
        </button>
      )}
    </div>
  );
};

export default App;
