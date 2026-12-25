import { Component } from 'react'

// Keeps a failed 3D scene (blocked download, lost GPU) from taking the page down.
export default class Guard extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? (this.props.fallback ?? null) : this.props.children }
}
