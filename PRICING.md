# Market-reference pricing

Reference tariffs reviewed 18 December 2026. Each starter listing includes the source URL in its database row and in its detail view. These are **reference daily rentals for a fictional fleet**, not live quotes or guaranteed availability.

| City | Model | Reference INR/day | Source |
|---|---|---:|---|
| Hyderabad | BMW 5 Series G30 | 16,000 | [Ridehire](https://ridehire.in/explore-vehicles/bmw-5-series-g30/self-drive) |
| Indore | Toyota Fortuner | 15,000 | [Indore Deals on Wheels](https://indoredealsonwheels.com/fleet) |
| Indore | Mahindra Thar | 4,500 | Same |
| Indore | Hyundai Creta | 3,499 | [RivoCars](https://www.rivocars.in/car-rental/indore) |
| Indore | Maruti Swift | 2,500 | Indore Deals on Wheels |
| Indore | Kia Seltos | 4,000 | Indore Deals on Wheels |
| Delhi NCR | Maruti Swift | 1,799 | [Self Drive Delhi](https://selfdrivedelhi.in/pricing/) |
| Delhi NCR | Hyundai Creta | 4,000 | Same |
| Delhi NCR | Mahindra Thar | 4,299 | [Self Drive Delhi Thar](https://selfdrivedelhi.in/cars/mahindra-thar/) |
| Mumbai | BMW 520d | 12,000 | [Friends Car](https://friendscar.in/) |
| Mumbai | Mercedes-Benz GLE | 16,000 | Same |
| Mumbai | Audi A4 | 15,000 | Same |
| Mumbai | Toyota Fortuner | 12,000 | Same |
| Mumbai | Hyundai Creta | 3,500 | Same |
| Mumbai | Maruti Swift | 2,500 | Same |
| Bengaluru | Maruti Swift | 2,500 | [Onroadz weekday tariff](https://onroadz.com/bangalore-cars-tariff/) |
| Bengaluru | Hyundai Creta | 4,000 | Same |
| Bengaluru | Mahindra Thar | 7,000 | Same |
| Hyderabad | Maruti Swift | 1,800 | [Onroadz Hyderabad weekday tariff](https://onroadz.com/telangana-weekday-tariff/) |
| Hyderabad | Mercedes-Benz S-Class W222 | 30,000 | [Ridehire](https://ridehire.in/explore-vehicles/mercedes-benz-s-class-w222/self-drive) |
| Hyderabad | BMW M2 Competition | 45,000 | [Ridehire](https://ridehire.in/explore-vehicles/bmw-m2-comp/self-drive) |

Some sources distinguish weekday/weekend, distance, delivery and vehicle variant. Velora uses one simple reference base rate per city and car for the demo. Deposit, fuel, mileage and vehicle features may vary by operator; the deposit and mileage fields in this demo are adjustable sample policy settings, not verified quotes for every provider. Generated catalogue imagery is illustrative; the application does not copy provider images.

## Calculation

- Rental = stored daily rate × number of 24-hour booking days.
- Refundable deposit = stored example deposit.
- Total simulated payment = rental + deposit.
- Real taxes, fuel, tolls, extra kilometres, insurance, delivery and booking fees may be different. These are not charged in this learning project.
