import React from 'react';
import { useParams } from 'react-router-dom';
import ListingDetail from '../components/listing/ListingDetail';

const ListingPage = () => {
  const { id } = useParams();
  return <ListingDetail listingId={id} />;
};

export default ListingPage;
