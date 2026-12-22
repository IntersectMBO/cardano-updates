import React from 'react';
import {useColorMode} from '@docusaurus/theme-common';
import useBaseUrl from '@docusaurus/useBaseUrl';
import MDXImg from '@theme/MDXComponents/Img';

type Props = {
  light: string;
  dark: string;
  alt: string;
  width: number;
  height: number;
};

export default function ThemedChart({light, dark, alt, width, height}: Props) {
  const {colorMode} = useColorMode();
  const src = useBaseUrl(colorMode === 'dark' ? dark : light);
  return (
    <p>
      <a href={src} target="_blank" rel="noopener noreferrer">
        <MDXImg src={src} alt={alt} width={width} height={height} />
      </a>
    </p>
  );
}
