import { Image } from '@sehee-design/react';
import * as styles from './story-thumbnail.css';

export const StoryThumbnail = ({
  thumbnailUrl,
}: {
  thumbnailUrl: string | null;
}) => (
  <Image
    className={styles.thumbnail}
    src={thumbnailUrl}
    fallbackSrc="/no-image.png"
    alt=""
  />
);
