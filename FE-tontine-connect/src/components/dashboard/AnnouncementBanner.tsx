
function AnnouncementBanner() {
  return (
    <div className="relative overflow-hidden bg-red-600 py-2.5 mt-5">
    {/* Conteneur défilant */}
    <div className="animate-marquee whitespace-nowrap w-[200%] flex items-center">
      {/* Texte répété pour remplir l'espace */}
      {[...Array(3)].map((_, i) => (
        <span 
          key={i}
          className="mx-4 text-sm md:text-base font-medium text-amber-300 inline-flex items-center gap-2"
        >
          <span className="hidden xs:inline">🚨</span>
          <span className="whitespace-nowrap">
            OFFRE SPÉCIALE : <strong className="font-semibold">+30%</strong> de bonus sur les nouvelles cotisations
          </span>
          <span className="inline-flex items-center gap-1 ml-2">
            <span className="animate-pulse">⭐</span>
            <span className="hidden sm:inline">Valable jusqu'au 31/12 !</span>
          </span>
        </span>
      ))}
    </div>

    {/* Dégradé de masquage */}
    <div className="absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-red-600 to-transparent z-10" />
    <div className="absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-red-600 to-transparent z-10" />
  </div>
  )
}

export default AnnouncementBanner