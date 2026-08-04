import { imageSources } from './images.js';

const branches = [
  {
    id: 1,
    name: 'Naturals Signature - Perumbakkam',
    address: 'Perumbakkam, Chennai, Tamil Nadu',
    area: 'Perumbakkam',
    image: imageSources.branches.perumbakkam,
    mapsLink: 'https://www.google.com/maps/place/Naturals+Signature+Salon/@12.9036775,80.2051698,17z/data=!3m1!4b1!4m6!3m5!1s0x3a525c7335317fdb:0xe248d0c4f03082b4!8m2!3d12.9036775!4d80.2077447!16s%2Fg%2F11cmchj35s?entry=ttu&g_ep=EgoyMDI2MDcxNS4wIKXMDSoASAFQAw%3D%3D',
  },
  {
    id: 2,
    name: 'Naturals - Sholinganallur',
    address: 'Sholinganallur, Chennai, Tamil Nadu',
    area: 'Sholinganallur',
    image: imageSources.branches.sholinganallur,
    // TODO: Replace this search URL with the official Sholinganallur Google Maps place URL.
    mapsLink: 'https://www.google.com/maps/search/?api=1&query=Naturals+Salon+Sholinganallur+Chennai',
  },
  {
    id: 3,
    name: 'Naturals - ECR Link Road',
    address: 'ECR Link Road, Chennai, Tamil Nadu',
    area: 'ECR Link Road',
    image: imageSources.branches.ecrLinkRoad,
    imageAlt: 'Naturals ECR Link Road Branch',
    // TODO: Replace this search URL with the official ECR Link Road Google Maps place URL.
    mapsLink: 'https://www.google.com/maps/search/?api=1&query=Naturals+Salon+ECR+Link+Road+Chennai',
  },
  {
    id: 4,
    name: 'Naturals Signature - Nookampalayam',
    address: 'Nookampalayam, Chennai, Tamil Nadu',
    area: 'Nookampalayam',
    image: imageSources.branches.nookampalayam,
    // TODO: Replace this search URL with the official Nookampalayam Google Maps place URL.
    mapsLink: 'https://www.google.com/maps/search/?api=1&query=Naturals+Signature+Salon+Nookampalayam+Chennai',
  },
];

export default branches;
