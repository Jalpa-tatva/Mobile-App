import React, {memo} from 'react';
import ShowImage from '@app/Components/FastImage/ShowImage';
import {styles} from './Styles';

export interface VideoProps {
  originalUrl: string;
  index?: any;
  photoList?: any;
}
export const PhotoItem = memo((props: VideoProps) => {
  return (
    <ShowImage
      imageList={props?.photoList}
      index={props.index}
      url={props.originalUrl}
      imageStyle={styles.imageWrapper}
      containerStyle={styles.rawItemContainer}
    />
  );
});
