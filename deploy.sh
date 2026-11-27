#!/bin/bash

# INFOGRA Deployment Script
# This script automates the deployment process

echo "🚀 Starting INFOGRA Deployment..."

# Clean previous build
echo "🧹 Cleaning previous build..."
rm -rf .next

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Build the project
echo "🔨 Building the project..."
npm run build

# Start the production server
echo "🌐 Starting production server..."
npm start
