"use client"

import { useEffect, useRef, useState } from "react"
import * as go from "gojs"
import { ReactDiagram } from "gojs-react"
import {
  Database,
  Server,
  Network,
  HardDrive,
  Shield,
  Smartphone,
  Globe,
  Cpu,
  X,
  Activity,
  AlertCircle,
  Info,
  CheckCircle,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import Navbar from "@/components/navbar"

const getIconForType = (type: string, category?: string) => {
  switch (type?.toLowerCase()) {
    case "server":
      return category?.toLowerCase() === "software" ? Globe : Server
    case "storage":
      return Database
    case "network":
      return Network
    case "database":
      return Database
    case "terminal":
      return Cpu
    case "service":
      return Shield
    case "application":
      return category?.toLowerCase() === "software" ? Smartphone : Server
    default:
      return HardDrive
  }
}

export default function TopologyArchitecture() {
  const diagramRef = useRef(null)
  const socketRef = useRef<WebSocket | null>(null)

  const [nodeData, setNodeData] = useState<any[]>([])
  const [linkData, setLinkData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [modalIsOpen, setModalIsOpen] = useState(false)
  const [modalContent, setModalContent] = useState<any>(null)
  const [selectedNodeKey, setSelectedNodeKey] = useState<string | null>(null)

  const closeModal = () => {
    setModalIsOpen(false)
    setModalContent(null)
  }

  useEffect(() => {
    const wsUrl = "ws://52.118.144.112:8443/ws"
    const ws = new WebSocket(wsUrl)
    socketRef.current = ws

    ws.onopen = () => {
      console.log("WebSocket connection established.")
      setError(null)
      ws.send("show me topology_main_process")
    }

    ws.onmessage = (event) => {
      const serverMessage = JSON.parse(event.data)
      console.log("Message from server:", serverMessage)

      if (serverMessage.event === "update" && serverMessage.components && serverMessage.relations) {
        setNodeData(serverMessage.components)
        setLinkData(serverMessage.relations)
        setLoading(false)
      } else if (serverMessage.event === "error") {
        setError(serverMessage.message)
        setLoading(false)
      }
    }

    ws.onerror = (err) => {
      console.error("WebSocket error:", err)
      setError("Failed to connect to the topology service.")
      setLoading(false)
    }

    ws.onclose = () => {
      console.log("WebSocket connection closed.")
    }

    return () => {
      ws.close()
    }
  }, [])

  useEffect(() => {
    const handleAssistantMessage = (event: CustomEvent<string>) => {
      const message = event.detail
      const topologyKey = message.trim().toLowerCase()
      console.log(`Assistant message received: "${topologyKey}"`)

      if (topologyKey && socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
        setLoading(true)
        socketRef.current.send(topologyKey)
      }
    }

    window.addEventListener("assistantMessage", handleAssistantMessage as EventListener)
    return () => {
      window.removeEventListener("assistantMessage", handleAssistantMessage as EventListener)
    }
  }, [])

  const handleNodeClick = (nodeKey: string, nodeData: any) => {
    setSelectedNodeKey(nodeKey)
    setNodeData((prev) =>
      prev.map((node) => ({ ...node, isSelected: node.key === nodeKey }))
    )
    setModalContent(nodeData)
    setModalIsOpen(true)
  }

  function initDiagram() {
    const $ = go.GraphObject.make
    const diagram = $(go.Diagram, {
      initialAutoScale: go.Diagram.Uniform,
      initialContentAlignment: go.Spot.Center,
      "undoManager.isEnabled": true,
      model: new go.GraphLinksModel({ linkKeyProperty: "key" }),
      padding: new go.Margin(20),
    })
    
    diagram.linkTemplate = $(
      go.Link,
      {
        routing: go.Link.AvoidsNodes,
        corner: 15,
        selectionAdorned: false,
        curve: go.Link.JumpOver,
      },
      $(go.Shape, {
        stroke: "#3A3A3C",
        strokeWidth: 2.5,
        opacity: 0.8,
      }),
      $(go.Shape, {
        toArrow: "Standard",
        stroke: "#3A3A3C",
        fill: "#3A3A3C",
        scale: 1.3,
      }),
      $(
        go.TextBlock,
        {
          segmentIndex: 0,
          segmentFraction: 0.5,
          font: "bold 9px Inter, sans-serif",
          stroke: "#3A3A3C",
          background: "rgb(255, 255, 255)",
          margin: 3,
        },
        new go.Binding("text", "name")
      )
    )

    diagram.nodeTemplate = $(
      go.Node,
      "Auto",
      {
        locationSpot: go.Spot.Center,
        click: (e, node) => handleNodeClick(node.data.key, node.data),
        selectionAdorned: false,
        shadowOffset: new go.Point(3, 3),
        shadowBlur: 12,
        shadowColor: "#ffffff",
      },
      $(
        go.Shape,
        "RoundedRectangle",
        {
          strokeWidth: 2,
          parameter1: 16,
          fill: "transparent",
          stroke: "#E25826",
        },
        new go.Binding("fill", "isSelected", (s) => (s ? "#E25826" : "transparent")),
        new go.Binding("stroke", "", (d) =>
          d.isSelected ? "#FFC20E" : d.is_active ? "#FFC20E" : "#E25826"
        ),
        new go.Binding("strokeWidth", "isSelected", (s) => (s ? 4 : 2))
      ),
      $(
        go.Panel,
        "Horizontal",
        { margin: 20 },
        $(
          go.Panel,
          "Auto",
          { margin: new go.Margin(0, 16, 0, 0) },
          $(
            go.Shape,
            "RoundedRectangle",
            { width: 56, height: 56, parameter1: 12, strokeWidth: 2 },
            new go.Binding("fill", "type", (type) => {
              if (!type) return "white" // ✅ fallback color
              switch (type.toLowerCase()) {
                case "server":
                case "service":
                  return "#FFC20E"
                case "database":
                case "storage":
                  return "#E25826"
                case "network":
                case "infrastructure":
                  return "#3A3A3C"
                case "terminal":
                  return "#939598"
                default:
                  return "white" // ✅ fallback instead of dark
              }
            }),
            new go.Binding("stroke", "is_active", (active) =>
              active ? "#3A3A3C" : "#939598"
            )
          ),
          $(
            go.TextBlock,
            { font: "bold 20px Arial", stroke: "white", textAlign: "center" },
            new go.Binding("text", "type", (type) => {
              switch (type?.toLowerCase()) {
                case "server":
                  return "🖥️"
                case "storage":
                  return "💾"
                case "network":
                  return "🌐"
                case "database":
                  return "🗄️"
                case "terminal":
                  return "🏧"
                case "service":
                  return "⚙️"
                case "infrastructure":
                  return "🏗️"
                default:
                  return "💻"
              }
            })
          )
        ),
        $(
          go.Panel,
          "Vertical",
          { alignment: go.Spot.Left, width: 160 },
          $(
            go.TextBlock,
            {
              font: "bold 15px Inter, sans-serif",
              stroke: "#3A3A3C",
              wrap: go.TextBlock.WrapFit,
              width: 160,
              textAlign: "left",
              margin: new go.Margin(0, 0, 6, 0),
            },
            new go.Binding("text")
          ),
          $(
            go.TextBlock,
            {
              font: "12px Inter, sans-serif",
              stroke: "#939598",
              textAlign: "left",
              width: 160,
              wrap: go.TextBlock.WrapFit,
              margin: new go.Margin(0, 0, 8, 0),
            },
            new go.Binding("text", "details", (d) => (d ? d.type : ""))
          ),
          $(
            go.TextBlock,
            {
              font: "bold 11px Inter, sans-serif",
              margin: new go.Margin(0, 0, 0, 0),
            },
            new go.Binding("text", "is_active", (a) => (a ? "ACTIVE" : "INACTIVE")),
            new go.Binding("stroke", "is_active", (a) => (a ? "#3A3A3C" : "#E25826"))
          )
        )
      )
    )

    diagram.layout = $(go.LayeredDigraphLayout, {
      direction: 90,
      layerSpacing: 120,
      columnSpacing: 80,
      setsPortSpots: false,
      packOption: go.LayeredDigraphLayout.PackStraighten,
      layeringOption: go.LayeredDigraphLayout.LayerLongestPathSource,
      cycleRemoveOption: go.LayeredDigraphLayout.CycleDepthFirst,
      initializeOption: go.LayeredDigraphLayout.InitDepthFirstOut,
      aggressiveOption: go.LayeredDigraphLayout.AggressiveLess,
    })

    return diagram
  }

  if (loading && nodeData.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#FFF9E6] to-[#FFF2E6]">
        <Navbar title="IT & Operations Topology" />
        <div className="flex justify-center items-center h-[80vh]">
          <div className="text-center">
            <Activity className="w-8 h-8 animate-spin mx-auto mb-4 text-[#E25826]" />
            <p className="text-[#3A3A3C]">Connecting to topology service...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#FFF9E6] to-[#FFF2E6]">
        <Navbar title="IT & Operations Topology" />
        <div className="flex justify-center items-center h-[80vh]">
          <Card className="max-w-md">
            <CardContent className="pt-6 text-center">
              <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Connection Error</h3>
              <p className="text-slate-600">{error}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF9E6] to-[#FFF2E6]">
      <Navbar title="IT & Operations Topology" />

      <div className="pt-20 p-6">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <Card className="bg-gradient-to-r from-[#E25826] to-[#FFC20E] text-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-2xl font-bold mb-2">Banking System Topology</h1>
                    <p className="text-orange-100">
                      Interactive visualization of system architecture and relationships
                    </p>
                    {selectedNodeKey && (
                      <p className="text-sm text-orange-200 mt-1">
                        Selected: {nodeData.find((n) => n.key === selectedNodeKey)?.text}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold">{nodeData.length}</div>
                      <div className="text-sm text-orange-100">Components</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{linkData.length}</div>
                      <div className="text-sm text-orange-100">Relations</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className={`${modalIsOpen ? "lg:col-span-3" : "lg:col-span-4"} transition-all duration-300`}>
              <Card className="h-[700px]">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Network className="w-5 h-5" />
                      <span>System Architecture</span>
                    </div>
                    {selectedNodeKey && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedNodeKey(null)
                          setNodeData((prevData) =>
                            prevData.map((node) => ({
                              ...node,
                              isSelected: false,
                            })),
                          )
                        }}
                        className="text-xs"
                      >
                        Clear Selection
                      </Button>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="h-[600px] border rounded-lg overflow-hidden">
                    <ReactDiagram
                      ref={diagramRef}
                      initDiagram={initDiagram}
                      divClassName="w-full h-full"
                      nodeDataArray={nodeData}
                      linkDataArray={linkData}
                      skipsDiagramUpdate={false} // ✅ force re-render when props change
                  />
                  </div>
                </CardContent>
              </Card>
            </div>

            {modalIsOpen && modalContent && (
              <div className="lg:col-span-1">
                <Card className="h-[700px] sticky top-6">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg flex items-center space-x-2">
                        {(() => {
                          const IconComponent = getIconForType(modalContent.type, modalContent.details?.category)
                          return <IconComponent className="w-5 h-5" />
                        })()}
                        <span className="truncate">{modalContent.text}</span>
                      </CardTitle>
                      <Button variant="ghost" size="sm" onClick={closeModal} className="h-8 w-8 p-0">
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>

                  <CardContent className="p-0">
                    <ScrollArea className="h-[580px] px-6">
                      <div className="space-y-4">
                        {/* Status Badge */}
                        <div className="flex items-center space-x-2">
                          <Badge
                            variant={modalContent.is_active ? "default" : "destructive"}
                            className={`flex items-center space-x-1 ${
                              modalContent.is_active
                                ? "bg-[#FFC20E] text-[#3A3A3C] hover:bg-[#FFC20E]/80"
                                : "bg-[#E25826] text-white hover:bg-[#E25826]/80"
                            }`}
                          >
                            {modalContent.is_active ? (
                              <CheckCircle className="w-3 h-3" />
                            ) : (
                              <AlertCircle className="w-3 h-3" />
                            )}
                            <span>{modalContent.is_active ? "Active" : "Inactive"}</span>
                          </Badge>
                        </div>

                        {/* Basic Info */}
                        <div className="space-y-3">
                          <div>
                            <label className="text-sm font-medium text-slate-600">Instance ID</label>
                            <p className="text-sm text-slate-900 font-mono bg-slate-50 p-2 rounded">
                              {modalContent.instance_id || "N/A"}
                            </p>
                          </div>

                          <div>
                            <label className="text-sm font-medium text-slate-600">Type</label>
                            <p className="text-sm text-slate-900">{modalContent.type || "N/A"}</p>
                          </div>
                        </div>

                        <Separator />

                        {/* Details Section */}
                        {modalContent.details && Object.keys(modalContent.details).length > 0 && (
                          <div className="space-y-3">
                            <h4 className="font-semibold text-slate-900 flex items-center space-x-2">
                              <Info className="w-4 h-4" />
                              <span>Details</span>
                            </h4>

                            <div className="space-y-3">
                              {Object.entries(modalContent.details).map(([key, value]) => (
                                <div key={key} className="space-y-1">
                                  <label className="text-sm font-medium text-slate-600 capitalize">
                                    {key.replace(/_/g, " ")}
                                  </label>
                                  <p className="text-sm text-slate-900 bg-slate-50 p-2 rounded">
                                    {String(value) || "N/A"}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
