# \# Architecture

# 

# AI Engineering Kit is a provider-neutral engineering operating system for

# AI coding agents.

# 

# It provides:

# 

# 1\. Rules

# 2\. Context

# 3\. Agent Roles

# 4\. Workflows

# 5\. Memory

# 6\. Tools

# 

# The system is designed so that agents can work across multiple projects

# without requiring the user to repeatedly explain the same engineering

# context.

# 

# \---

# 

# \## Core Flow

# 

# ```text

# User Request

# &#x20;    │

# &#x20;    ▼

# Understand Task

# &#x20;    │

# &#x20;    ▼

# Identify Scope

# &#x20;    │

# &#x20;    ▼

# Load Relevant Project Context

# &#x20;    │

# &#x20;    ▼

# Load Relevant Memory

# &#x20;    │

# &#x20;    ▼

# Select Agent Role

# &#x20;    │

# &#x20;    ▼

# Select Workflow

# &#x20;    │

# &#x20;    ▼

# Inspect Repository

# &#x20;    │

# &#x20;    ▼

# Create Implementation Plan

# &#x20;    │

# &#x20;    ▼

# Implement

# &#x20;    │

# &#x20;    ▼

# Validate

# &#x20;    │

# &#x20;    ▼

# Review

# &#x20;    │

# &#x20;    ▼

# Report

