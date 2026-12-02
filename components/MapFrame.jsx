const MAP = 'https://www.google.com/maps?q=31.5516555,74.3463241&z=16&output=embed';

export default function MapFrame() {
  return (
    <div className="map-frame">
      <iframe
        title="Map showing Aitchison College, Lahore"
        src={MAP}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    </div>
  );
}
