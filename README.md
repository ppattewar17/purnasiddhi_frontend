# Purnsiddhi Developers & Investors - Frontend

**Tagline:** One Call. Complete Property Solution.

A modern React + TypeScript frontend for a comprehensive property services platform.

## Features

- **Clean Service Hierarchy**: 12 main service categories with sub-services
- **Responsive Design**: Mobile-first, professional UI
- **Simple Dashboard**: Overview of key metrics and quick actions
- **Type-Safe**: Built with TypeScript
- **Modern Stack**: React 18, Vite, React Router

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Application will be available at http://localhost:3000

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── Header/          # Navigation header
│   ├── ServiceCard/     # Service card component
│   └── ServiceDetail/   # Service detail modal
├── data/
│   └── servicesData.ts  # Service hierarchy data
├── pages/
│   ├── Home/           # Landing page
│   ├── Services/       # Services listing
│   └── Dashboard/      # Admin dashboard
├── styles/
│   └── index.css       # Global styles
├── types/
│   └── service.ts      # TypeScript types
├── App.tsx             # Main app component
└── main.tsx           # Entry point
```

## Services

The platform offers 12 main service categories:

1. Plot Services
2. Flat Services
3. Property Verification
4. Company Partnership
5. Investment Partnership
6. NRI Property Services
7. Property Development
8. Vastu Services
9. Site Visit & Measurement
10. Legal & Document Assistance
11. Agent / Local Partner
12. Other Requirements

## Technologies

- React 18
- TypeScript
- Vite
- React Router v6
- Lucide React (icons)
