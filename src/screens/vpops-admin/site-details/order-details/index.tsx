import React, { useMemo } from "react";
import { useParams } from "react-router-dom";
import {
  OrderDetails,
  OrderDetailsStep,
  OrderSummary,
  CustomerInfo,
  OrderInfo,
  PickupInfo,
  DeliveryInfo,
  OrderStatusRow,
  PackageRow,
} from "@/components/OrderDetails";

const VpopsOrderDetails: React.FC = () => {
  const { orderId } = useParams<{
    siteName: string;
    routeId: string;
    orderId: string;
  }>();

  // Steps for progress tracker
  const steps = useMemo<OrderDetailsStep[]>(
    () => [
      { key: "Scheduled", done: true },
      { key: "Driver Assigned", done: true },
      { key: "Pickup Complete", done: true },
      { key: "Delivery Complete", done: false, badgeText: "04" },
    ],
    []
  );

  // Order summary
  const order = useMemo<OrderSummary>(
    () => ({
      orderId: orderId || "103.121525",
      route: "RT-101",
      driver: "Michelle Martinez",
      deliveredAt: "9:00 AM",
    }),
    [orderId]
  );

  // Customer information
  const customer = useMemo<CustomerInfo>(
    () => ({
      name: "Jack Shimon",
      email: "jack456@gmail.com",
      phone: "+1 (555) 426-9446",
    }),
    []
  );

  // Order information
  const orderInfo = useMemo<OrderInfo>(
    () => ({
      orderedOn: "12/15/2025 9:38 pm IST",
      roundTrip: "N",
      pickupFrom: "12/15/2025 10:07 am",
      pickupTo: "12/15/2025 3:30 pm",
      pickupArrival: "12/16/2025 12:38 pm",
      deliveryFrom: "12/16/2025 10:07 am",
      deliveryTo: "12/16/2025 6:00 pm",
      deliveryArrival: "12/16/2025 12:38 pm",
      service: "DDS Next-Day",
      vehicle: "Car",
      pieces: "1",
      weight: "4",
      declaredValue: "-",
      cod: "0.00 at",
      chargesBase: "$0.00",
      chargesPackage: "$9.95",
      chargesTotal: "$9.95",
    }),
    []
  );

  // Pickup information
  const pickupInfo = useMemo<PickupInfo>(
    () => ({
      company: "Silk Screen Express, LLC",
      contact: "Olive Jesico",
      phone: "+1 (555) 456-789456",
      address: "7611 W 185th St Tinley Park, IL 60477",
      pickupInstructions: "-",
      deliveryInstructions: "-",
    }),
    []
  );

  // Delivery information
  const deliveryInfo = useMemo<DeliveryInfo>(
    () => ({
      company: "METRA PPE",
      contact: "Walter Williams",
      phone: "+1 (555) 456-789456",
      address: "1619 West 87th Street APT 2R Chicago, IL 60620",
    }),
    []
  );

  // Order status history
  const orderStatus = useMemo<OrderStatusRow[]>(
    () => [
      {
        location: "Chicago, IL",
        refNo2: "12/16/2025 12:39:00 PM",
        timeZone: "CTS",
        details: "Shipment completed and signed by [Walter]",
      },
      {
        location: "Tinley Park, IL",
        refNo2: "12/16/2025 12:38:59 PM",
        timeZone: "CTS",
        details: "Pickup completed",
      },
      {
        location: "Chicago, IL",
        refNo2: "12/16/2025 12:38:00 PM",
        timeZone: "CTS",
        details: "Shipment reached delivery location",
      },
      {
        location: "Tinley Park, IL",
        refNo2: "12/16/2025 12:38:00 PM",
        timeZone: "CTS",
        details: "Driver reached pickup location",
      },
      {
        location: "-",
        refNo2: "12/15/2025 9:38 PM",
        timeZone: "CTS",
        details: "Shipment information received",
      },
    ],
    []
  );

  // Package details
  const packages = useMemo<PackageRow[]>(
    () => [
      {
        refNo: "A25284",
        refNo2: "-",
        refNo3: "-",
        refNo4: "-",
        type: "Bag",
        weight: 1,
        length: 19,
        width: 12,
        height: 1,
      },
      {
        refNo: "A25284",
        refNo2: "-",
        refNo3: "-",
        refNo4: "-",
        type: "Box",
        weight: 1,
        length: 12,
        width: 19,
        height: 2,
      },
    ],
    []
  );

  const handleAddCustomEvent = (eventDetails: string) => {
    // Handle custom event addition
    console.log("Custom event added:", eventDetails);
    // In a real app, this would make an API call
  };

  return (
    <OrderDetails
      steps={steps}
      order={order}
      customer={customer}
      orderInfo={orderInfo}
      pickupInfo={pickupInfo}
      deliveryInfo={deliveryInfo}
      orderStatus={orderStatus}
      packages={packages}
      onAddCustomEvent={handleAddCustomEvent}
      showAddEventButton={true}
    />
  );
};

export default VpopsOrderDetails;
