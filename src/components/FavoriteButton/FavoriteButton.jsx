import './FavoriteButton.css';
import { useFavorites } from '../../utils/favorites';

function FavoriteButton({ id, title, className = '' }) {
    const { ids, toggle } = useFavorites();
    const isFavorite = ids.includes(id);
    const iconStyle = isFavorite ? 'fa-solid' : 'fa-regular';

    return (
        <button
            type="button"
            className={`favorite ${isFavorite ? 'on' : ''} ${className}`}
            aria-pressed={isFavorite}
            aria-label={`${title} 찜`}
            onClick={() => toggle(id)}
        >
            <i className={`${iconStyle} fa-heart`} aria-hidden="true"></i>
        </button>
    );
}

export default FavoriteButton;
