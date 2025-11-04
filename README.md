# Product Management System

A modern, feature-rich product management application built with Angular 18, featuring a comprehensive dashboard, CRUD operations, and advanced data management capabilities.

![Angular](https://img.shields.io/badge/Angular-18.2.0-red?style=flat-square&logo=angular)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5.2-blue?style=flat-square&logo=typescript)
![Material](https://img.shields.io/badge/Material-18.2.14-purple?style=flat-square&logo=material-design)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

## Features

### Dashboard & Analytics
- Real-time dashboard with comprehensive statistics
- Product distribution by category with visual charts
- Status distribution (Active/Inactive/Discontinued)
- Top products by stock and value
- Low stock alerts with severity indicators
- Recent activity tracking
- Live clock with real-time date and time display

### Product Management
- Complete CRUD operations for products
- Advanced filtering by name, category, and status
- Real-time search functionality
- Image upload support with drag & drop
- Pagination (5, 10, 25, 50, 100 items per page)
- Sort by multiple criteria
- Active filter chips display

### Category Management
- Create, read, update, and delete categories
- Custom icons and color coding
- Product count per category
- Category-based filtering

### Import/Export
- **Export formats**: CSV, JSON, PDF
- **Import**: CSV and JSON files
- Duplicate detection and management
- Preview before import
- Automatic field mapping
- Professional PDF tables with styling

### Additional Features
- **Multi-language support**: English and French (i18n)
- **Live clock**: Real-time date and time display in French format
- **Responsive design**: Mobile, tablet, and desktop optimized
- **Material Design**: Modern, professional UI with glassmorphism effects
- **TypeScript**: Fully typed with strict mode
- **Signals API**: Latest Angular 18 features

## Tech Stack

- **Frontend**: Angular 18.2.0
- **UI Framework**: Angular Material 18.2.14
- **Language**: TypeScript 5.5.2
- **Backend**: JSON Server 1.0.0-beta.3
- **PDF Generation**: jsPDF 3.0.3 + jsPDF-AutoTable 5.0.2
- **i18n**: @ngx-translate 17.0.0
- **Build Tool**: Angular CLI 18.2.3

## Prerequisites

Before you begin, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) (v9 or higher)
- [Angular CLI](https://angular.io/cli) (v18 or higher)

```bash
npm install -g @angular/cli
```

## Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/angular-product-management-app.git
cd angular-product-management-app
```

2. **Install dependencies**
```bash
npm install
```

3. **Verify installation**
```bash
ng version
```

## Running the Application

### Development Mode

You need to run two servers simultaneously:

**Terminal 1 - JSON Server (Backend)**
```bash
npm run json-server
```
The API will be available at `http://localhost:3000`

**Terminal 2 - Angular Dev Server (Frontend)**
```bash
npm start
# or
ng serve
```
Navigate to `http://localhost:4200`

The application will automatically reload if you change any source files.

### Production Build

```bash
npm run build
```
Build artifacts will be stored in the `dist/` directory.

## Testing

### Run Unit Tests
```bash
npm test
```

### Run Tests in Headless Mode
```bash
npm run test:headless
```

### Run Tests with Coverage
```bash
npm run test:coverage
```
Coverage reports will be generated in the `coverage/` directory.

## Project Structure

```
product-crud/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── dashboard/          # Dashboard with analytics
│   │   │   ├── product-list/       # Product listing with filters
│   │   │   ├── product-form/       # Add/Edit product form
│   │   │   ├── product-detail/     # Product details view
│   │   │   ├── category-list/      # Category management
│   │   │   ├── category-form/      # Category form
│   │   │   ├── image-upload/       # Image upload component
│   │   │   ├── confirm-dialog/     # Confirmation dialogs
│   │   │   ├── import-preview-dialog/
│   │   │   ├── duplicate-manager-dialog/
│   │   │   └── import-export/      # Import/Export functionality
│   │   ├── services/
│   │   │   ├── product.service.ts  # Product CRUD operations
│   │   │   └── category.service.ts # Category management
│   │   ├── models/
│   │   │   ├── product.model.ts    # Product interface
│   │   │   └── category.model.ts   # Category interface
│   │   └── app.component.ts        # Root component with toolbar
│   ├── assets/
│   │   └── i18n/                   # Translation files (en.json, fr.json)
│   └── styles.scss                 # Global styles
├── db.json                         # JSON Server database
├── karma.conf.js                   # Karma configuration
└── package.json                    # Dependencies
```

## API Endpoints

The JSON Server provides the following endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/products` | Get all products |
| GET | `/products/:id` | Get product by ID |
| POST | `/products` | Create new product |
| PUT | `/products/:id` | Update product |
| DELETE | `/products/:id` | Delete product |
| GET | `/categories` | Get all categories |
| GET | `/categories/:id` | Get category by ID |
| POST | `/categories` | Create new category |
| PUT | `/categories/:id` | Update category |
| DELETE | `/categories/:id` | Delete category |

### Query Parameters

```bash
# Filter products
GET /products?category=Electronics
GET /products?status=active

# Search
GET /products?q=laptop

# Pagination
GET /products?_page=1&_limit=10

# Sort
GET /products?_sort=price&_order=asc
```

## Usage Guide

### Adding a Product
1. Navigate to "Products" section
2. Click "Add Product" button
3. Fill in product details (name, category, price, quantity, status)
4. Optionally upload an image
5. Click "Save"

### Filtering Products
1. Use the search bar to filter by name or category
2. Select a category from the dropdown
3. Choose a status (Active/Inactive/Discontinued)
4. View active filter chips
5. Click "Reset Filters" to clear all filters

### Exporting Data
1. Navigate to "Import/Export" section
2. Select export format (CSV, JSON, or PDF)
3. Choose data type (Products or Categories)
4. Click "Export" - file downloads automatically

### Importing Data
1. Go to "Import/Export"
2. Select file type (CSV or JSON)
3. Choose your file
4. Preview the data
5. Handle duplicates if any
6. Confirm import

## Configuration

### Change Language
The language switcher is available in the toolbar. Click the language button to toggle between English (EN) and French (FR).

### Modify Pagination
Default pagination is set to 5 items per page. You can change this in the component files or via the page size selector in the UI (5, 10, 25, 50, 100).

### Database Location
The database file `db.json` is located in the parent directory (`../db.json`). The path is configured in [package.json](package.json):

```json
"json-server": "json-server --watch ../db.json --port 3000"
```

**Note**: If your `db.json` is in a different location, update this script accordingly.

## Features Showcase

### Real-time Dashboard
- Live statistics cards with color gradients
- Category distribution horizontal bar charts
- Status distribution visual blocks with gradients
- Top 5 products by stock with images
- Low stock alerts with severity levels (critical/danger/warning)
- Recent activity timeline with time ago display
- Top 5 products by inventory value with medal rankings

### Advanced Filtering
- Multi-criteria search (name, category)
- Category dropdown filter
- Status filter (Active/Inactive/Discontinued)
- Active filter chips with remove option
- Quick reset button
- Real-time results update

### Export Capabilities
- **PDF**: Professional tables with colored headers, striped rows, totals
- **CSV**: Excel-compatible format with proper encoding
- **JSON**: Raw data export with proper structure

### Responsive Design
- Mobile-first approach
- Adaptive grid layouts
- Touch-friendly interface
- Breakpoints: 768px, 1024px
- Sidebar navigation on mobile

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance

- Angular Signals for reactive state management
- Computed values for efficient recalculation
- Optimized change detection
- Lazy loading ready architecture
- Minimal bundle size with tree-shaking
- Image placeholders for better UX

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Code Style
- Follow Angular style guide
- Use TypeScript strict mode
- Write unit tests for new features
- Update documentation as needed

## Troubleshooting

### Port Already in Use
If port 4200 or 3000 is already in use:

```bash
# For Angular
ng serve --port 4300

# For JSON Server
json-server --watch ../db.json --port 3001
```

### Database Path Issues
If you get errors about `db.json` not found:

1. Check if `db.json` exists in the parent directory
2. Update the path in `package.json`:
   ```json
   "json-server": "json-server --watch ./db.json --port 3000"
   ```

### CORS Issues
JSON Server includes CORS headers by default. If you encounter issues, ensure both servers are running on the correct ports.

### Module Not Found
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Future Enhancements

- [ ] User authentication and authorization
- [ ] Role-based access control
- [ ] Real backend integration (REST API / GraphQL)
- [ ] Advanced analytics with Chart.js / D3.js
- [ ] Product variants and options
- [ ] Inventory history tracking
- [ ] Barcode scanning
- [ ] Print labels and barcodes
- [ ] Email notifications for low stock
- [ ] Dark mode theme toggle
- [ ] Multi-warehouse support
- [ ] Product reviews and ratings

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Author

**Your Name**
- GitHub: [@yourusername](https://github.com/yourusername)
- LinkedIn: [Your Name](https://linkedin.com/in/yourprofile)
- Email: your.email@example.com

## Acknowledgments

- [Angular Team](https://angular.io/) for the amazing framework
- [Material Design](https://material.angular.io/) for the beautiful UI components
- [JSON Server](https://github.com/typicode/json-server) for the simple mock backend
- [ngx-translate](https://github.com/ngx-translate/core) for internationalization
- [jsPDF](https://github.com/parallax/jsPDF) for PDF generation
- [Unsplash](https://unsplash.com/) for high-quality product images

---

**Built with ❤️ using Angular 18**

*Last updated: November 2025*
