import React from 'react';
import { Link } from 'react-router-dom';
type ImgProps = React.ImgHTMLAttributes<HTMLImageElement> & {fill?: boolean; priority?: boolean; quality?: number};
export function MarketingImage({fill, priority, quality, style, alt, ...props}: ImgProps) {
  return <img {...props} alt={alt || ''} loading={priority ? 'eager' : 'lazy'} decoding="async"
    style={{ ...(fill ? {position:'absolute',height:'100%',width:'100%',inset:0,objectFit:'cover'} as React.CSSProperties : {}), ...style }}/>;
}
type LinkProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>,'href'> & {href:string; children?:React.ReactNode};
export function MarketingLink({href, children, ...props}: LinkProps) {
  return <Link to={href} {...props}>{children}</Link>;
}
