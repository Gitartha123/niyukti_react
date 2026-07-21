import React from "react";
import type { ImageProps } from "../../types/image";

const AppImage: React.FC<ImageProps> = ({
    src,
    alt,
    className = "",
    loading = "lazy",
    width,
    height,
}) => {
    return (
        <img
            src={src}
            alt={alt}
            className={className}
            loading={loading}
            width={width}
            height={height}
        />
    );
};

export default AppImage;